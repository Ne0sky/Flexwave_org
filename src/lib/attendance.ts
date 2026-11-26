import { getAdminDb } from "@/lib/supabase";
import { getCurrentProfile } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function requireEmployeeOrAdmin() {
  const profile = await getCurrentProfile();
  if (!profile) return { profile: null, response: NextResponse.json({ error: "Please sign in again." }, { status: 401 }) };
  if (!profile.is_active) return { profile: null, response: NextResponse.json({ error: "Your account is inactive." }, { status: 403 }) };
  return { profile, response: null };
}

export function localDate(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = (v: number) => v * Math.PI / 180;
  const dLat = rad(lat2-lat1), dLon = rad(lon2-lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLon/2)**2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export async function getPolicy() {
  const db = getAdminDb();
  if (!db) return { db: null, policy: null, error: "Server Supabase secret is not configured." };
  const { data, error } = await db.from("attendance_policies").select("*").eq("id", 1).maybeSingle();
  return { db, policy: data, error: error?.message || null };
}

export async function isWorkingDay(db: NonNullable<ReturnType<typeof getAdminDb>>, date: string, workingDays: number[]) {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  const isoDay = day === 0 ? 7 : day;
  if (!workingDays.includes(isoDay)) return false;
  const { data } = await db.from("holidays").select("id").eq("holiday_date", date).maybeSingle();
  return !data;
}

export async function consecutiveLateCount(db: NonNullable<ReturnType<typeof getAdminDb>>, employeeId: string, today: string, workingDays: number[]) {
  const start = new Date(`${today}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 45);
  const from = start.toISOString().slice(0, 10);
  const { data } = await db.from("attendance_records").select("attendance_date,status").eq("employee_id", employeeId).gte("attendance_date", from).lt("attendance_date", today).order("attendance_date", { ascending: false });
  const byDate = new Map((data || []).map((r: {attendance_date:string;status:string}) => [r.attendance_date, r.status]));
  let streak = 0;
  const cursor = new Date(`${today}T12:00:00Z`);
  for (let i = 0; i < 45; i++) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    const date = cursor.toISOString().slice(0, 10);
    if (!(await isWorkingDay(db, date, workingDays))) continue;
    if (byDate.get(date) === "late") streak++;
    else break;
    if (streak >= 2) break;
  }
  return streak;
}
