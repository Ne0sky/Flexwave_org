import { NextRequest, NextResponse } from "next/server";
import { isAdmin, getCurrentProfile } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { getPolicy, localDate, isWorkingDay } from "@/lib/attendance";

export async function GET(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Server Supabase secret is not configured." }, { status: 503 });
  const { policy } = await getPolicy();
  const date = request.nextUrl.searchParams.get("date") || localDate(policy?.timezone || "Asia/Kolkata");
  const [{ data: records, error }, { data: employees }, { data: adjustments }] = await Promise.all([
    db.from("attendance_records").select("*").eq("attendance_date", date).order("check_in_at", { ascending: true }),
    db.from("profiles").select("id,full_name,employee_code,email,department,monthly_salary,is_active").eq("role", "employee").eq("is_active", true).order("full_name"),
    db.from("payroll_adjustments").select("*").eq("status", "pending").order("created_at", { ascending: false })
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const byEmployee = new Map((records || []).map((r: any) => [r.employee_id, r]));
  const employeeMap = new Map((employees || []).map((e: any) => [e.id, e]));
  return NextResponse.json({ date, policy, employees: (employees || []).map((e: any) => ({ ...e, attendance: byEmployee.get(e.id) || null })), adjustments: (adjustments || []).map((a: any) => ({ ...a, employee: employeeMap.get(a.employee_id) || null })) });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Server Supabase secret is not configured." }, { status: 503 });
  const body = await request.json();
  if (body.action === "review_adjustment") {
    if (!body.id || !["approved", "rejected"].includes(body.status)) return NextResponse.json({ error: "Invalid adjustment review." }, { status: 400 });
    const adminProfile = await getCurrentProfile();
    const { error: reviewError } = await db.from("payroll_adjustments").update({ status: body.status, reviewed_by: adminProfile?.id || null, reviewed_at: new Date().toISOString() }).eq("id", body.id).eq("status", "pending");
    if (reviewError) return NextResponse.json({ error: reviewError.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  if (body.action !== "mark_absent" || !body.employee_id || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) return NextResponse.json({ error: "Invalid absence request." }, { status: 400 });
  const [{ data: employee }, { data: policy }] = await Promise.all([
    db.from("profiles").select("id,monthly_salary,full_name").eq("id", body.employee_id).eq("role", "employee").single(),
    db.from("attendance_policies").select("salary_divisor").eq("id", 1).single()
  ]);
  if (!employee) return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  const { policy: fullPolicy } = await getPolicy();
  const today = localDate(fullPolicy?.timezone || "Asia/Kolkata");
  if (body.date > today) return NextResponse.json({ error: "You cannot mark a future date absent." }, { status: 400 });
  if (!(await isWorkingDay(db, body.date, fullPolicy?.working_days || [1,2,3,4,5,6]))) return NextResponse.json({ error: "This date is not a scheduled working day or is configured as a holiday." }, { status: 400 });
  const { data: existing } = await db.from("attendance_records").select("id,check_in_at").eq("employee_id", employee.id).eq("attendance_date", body.date).maybeSingle();
  if (existing?.check_in_at) return NextResponse.json({ error: "This employee has already checked in. Cannot mark absent." }, { status: 409 });
  const { data: record, error } = await db.from("attendance_records").upsert({ employee_id: employee.id, attendance_date: body.date, status: "absent", source: "admin", admin_note: String(body.note || "Marked absent by administrator"), updated_at: new Date().toISOString() }, { onConflict: "employee_id,attendance_date" }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const amount = Math.round((Number(employee.monthly_salary || 0) / Number(policy?.salary_divisor || 26))*100)/100;
  if (amount > 0) await db.from("payroll_adjustments").upsert({ employee_id: employee.id, attendance_record_id: record.id, adjustment_date: body.date, adjustment_type: "absence", amount, reason: "Absence marked by administrator. Pending payroll review." }, { onConflict: "employee_id,adjustment_date,adjustment_type", ignoreDuplicates: true });
  return NextResponse.json({ ok: true });
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Server Supabase secret is not configured." }, { status: 503 });
  const b = await request.json();
  const lat = b.office_latitude === "" || b.office_latitude == null ? null : Number(b.office_latitude);
  const lng = b.office_longitude === "" || b.office_longitude == null ? null : Number(b.office_longitude);
  const radius = Number(b.radius_meters), grace = Number(b.grace_period_minutes), divisor = Number(b.salary_divisor);
  // PostgreSQL `time` columns are commonly returned as HH:MM:SS, while
  // HTML time inputs and our original validator used HH:MM only.
  const normalizeTime = (value: unknown) => {
    if (typeof value !== "string" || !/^\d{2}:\d{2}(:\d{2}(?:\.\d+)?)?$/.test(value)) return null;
    const [hours, minutes] = value.split(":").map(Number);
    if (hours > 23 || minutes > 59) return null;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  };
  const startTime = normalizeTime(b.work_start_time);
  const endTime = normalizeTime(b.work_end_time);
  if (lat == null || lng == null) return NextResponse.json({ error: "Set both office coordinates first. Click 'Use my current location' or enter the latitude and longitude manually." }, { status: 400 });
  if (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lng) || Math.abs(lng)>180 || !Number.isInteger(radius) || radius<25 || radius>2000 || !Number.isInteger(grace) || grace<0 || grace>180 || !Number.isInteger(divisor) || divisor<1 || divisor>31 || !startTime || !endTime) {
    return NextResponse.json({ error: "Invalid attendance settings. Check latitude (-90 to 90), longitude (-180 to 180), radius (25–2000m), shift times, grace period (0–180) and salary divisor (1–31)." }, { status: 400 });
  }
  const workingDays = Array.isArray(b.working_days) ? b.working_days.map(Number).filter((n:number)=>Number.isInteger(n)&&n>=1&&n<=7) : [1,2,3,4,5,6];
  if (workingDays.length === 0) return NextResponse.json({ error: "Select at least one working day." }, { status: 400 });
  const { error } = await db.from("attendance_policies").upsert({ id:1, office_latitude:lat, office_longitude:lng, radius_meters:radius, work_start_time:startTime, work_end_time:endTime, grace_period_minutes:grace, timezone:String(b.timezone || "Asia/Kolkata"), working_days:workingDays, salary_divisor:divisor, updated_at:new Date().toISOString() }, { onConflict:"id" });
  if(error)return NextResponse.json({error:error.message},{status:400});
  return NextResponse.json({ok:true});
}
