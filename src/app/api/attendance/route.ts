import { NextRequest, NextResponse } from "next/server";
import { requireEmployeeOrAdmin, localDate, distanceMeters, getPolicy, consecutiveLateCount, isWorkingDay } from "@/lib/attendance";

export async function GET() {
  const { profile, response } = await requireEmployeeOrAdmin();
  if (response) return response;
  const { db, policy, error } = await getPolicy();
  if (!db || !policy) return NextResponse.json({ error: error || "Attendance settings are not configured." }, { status: 503 });
  const today = localDate(policy.timezone);
  const start = new Date(`${today}T12:00:00Z`); start.setUTCDate(start.getUTCDate()-30);
  const [{ data: record }, { data: adjustments }, { data: history }] = await Promise.all([
    db.from("attendance_records").select("*").eq("employee_id", profile!.id).eq("attendance_date", today).maybeSingle(),
    db.from("payroll_adjustments").select("id,adjustment_date,adjustment_type,amount,reason,status").eq("employee_id", profile!.id).order("created_at", { ascending: false }).limit(10),
    db.from("attendance_records").select("attendance_date,status,check_in_at,check_out_at,late_minutes").eq("employee_id", profile!.id).gte("attendance_date", start.toISOString().slice(0,10)).order("attendance_date", { ascending: false })
  ]);
  return NextResponse.json({ today, record, history: history || [], adjustments: adjustments || [], policy: { work_start_time: policy.work_start_time, work_end_time: policy.work_end_time, grace_period_minutes: policy.grace_period_minutes, timezone: policy.timezone, location_configured: policy.office_latitude != null && policy.office_longitude != null, radius_meters: policy.radius_meters } });
}

export async function POST(request: NextRequest) {
  const { profile, response } = await requireEmployeeOrAdmin();
  if (response) return response;
  if (profile!.role !== "employee") return NextResponse.json({ error: "Only employee accounts can record attendance." }, { status: 403 });
  const { db, policy, error } = await getPolicy();
  if (!db || !policy) return NextResponse.json({ error: error || "Attendance settings are not configured." }, { status: 503 });
  if (policy.office_latitude == null || policy.office_longitude == null) return NextResponse.json({ error: "The office location has not been configured by the administrator." }, { status: 409 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const action = body.action === "checkout" ? "checkout" : "checkin";
  const latitude = Number(body.latitude), longitude = Number(body.longitude), accuracy = Number(body.accuracy);
  if (![latitude, longitude, accuracy].every(Number.isFinite) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0 || accuracy > 100) {
    return NextResponse.json({ error: "Location is unavailable or too inaccurate. Enable precise location and try again." }, { status: 400 });
  }
  const today = localDate(policy.timezone);
  if (!(await isWorkingDay(db, today, policy.working_days || [1,2,3,4,5,6]))) return NextResponse.json({ error: "Today is not a scheduled working day." }, { status: 403 });
  const now = new Date();
  const distance = distanceMeters(latitude, longitude, Number(policy.office_latitude), Number(policy.office_longitude));
  if (distance > Number(policy.radius_meters)) return NextResponse.json({ error: `You are approximately ${Math.round(distance)} metres from the office. Attendance is allowed within ${policy.radius_meters} metres.` }, { status: 403 });
  const { data: existing } = await db.from("attendance_records").select("*").eq("employee_id", profile!.id).eq("attendance_date", today).maybeSingle();
  if (action === "checkin") {
    if (existing?.check_in_at) return NextResponse.json({ error: "You have already checked in today.", record: existing }, { status: 409 });
    const timeZone = policy.timezone || "Asia/Kolkata";
    const localTime = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
    const [hour, minute] = String(policy.work_start_time).slice(0,5).split(":").map(Number);
    const [nowHour, nowMinute] = localTime.split(":").map(Number);
    const delayMinutes = Math.max(0, nowHour*60+nowMinute-(hour*60+minute));
    const lateMinutes = delayMinutes > Number(policy.grace_period_minutes) ? delayMinutes : 0;
    const status = lateMinutes > 0 ? "late" : "present";
    const values = { employee_id: profile!.id, attendance_date: today, status, check_in_at: now.toISOString(), check_in_latitude: latitude, check_in_longitude: longitude, check_in_accuracy_meters: accuracy, distance_from_office_meters: Math.round(distance), late_minutes: lateMinutes, source: "gps", admin_note: null, updated_at: now.toISOString() };
    const result = existing
      ? await db.from("attendance_records").update(values).eq("id", existing.id).select("*").single()
      : await db.from("attendance_records").insert(values).select("*").single();
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 400 });
    await db.from("payroll_adjustments").delete().eq("employee_id", profile!.id).eq("adjustment_date", today).eq("adjustment_type", "absence").eq("status", "pending");
    if (status === "late") {
      const previousLate = await consecutiveLateCount(db, profile!.id, today, policy.working_days || [1,2,3,4,5,6]);
      if (previousLate === 2 && Number(profile!.monthly_salary) > 0) {
        const amount = Math.round((Number(profile!.monthly_salary) / Number(policy.salary_divisor || 26))*100)/100;
        await db.from("payroll_adjustments").upsert({ employee_id: profile!.id, attendance_record_id: result.data.id, adjustment_date: today, adjustment_type: "late_streak", amount, reason: "Three consecutive scheduled working days with late arrival. Pending admin review." }, { onConflict: "employee_id,adjustment_date,adjustment_type", ignoreDuplicates: true });
      }
    }
    return NextResponse.json({ record: result.data, message: status === "late" ? `Checked in ${lateMinutes} minutes after shift start.` : "Check-in recorded successfully." });
  }
  if (!existing?.check_in_at) return NextResponse.json({ error: "Check in before checking out." }, { status: 409 });
  if (existing.check_out_at) return NextResponse.json({ error: "You have already checked out today." }, { status: 409 });
  const { data, error: updateError } = await db.from("attendance_records").update({ check_out_at: now.toISOString(), check_out_latitude: latitude, check_out_longitude: longitude, check_out_accuracy_meters: accuracy, updated_at: now.toISOString() }).eq("id", existing.id).select("*").single();
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });
  return NextResponse.json({ record: data, message: "Check-out recorded successfully." });
}
