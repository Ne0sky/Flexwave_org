import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Server Supabase secret is not configured." }, { status: 503 });
  const { data, error } = await db.from("profiles").select("id,full_name,employee_code,email,phone,department,designation,monthly_salary,joining_date,is_active,created_at").eq("role", "employee").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data || []);
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Server Supabase secret is not configured." }, { status: 503 });
  try {
    const b = await request.json();
    const full_name = String(b.full_name || "").trim();
    const email = String(b.email || "").trim().toLowerCase();
    const password = String(b.password || "");
    const employee_code = String(b.employee_code || "").trim();
    if (!full_name || !email || !employee_code || password.length < 10) return NextResponse.json({ error: "Name, email, employee ID and a password of at least 10 characters are required." }, { status: 400 });
    const salary = Number(b.monthly_salary);
    if (!Number.isFinite(salary) || salary < 0) return NextResponse.json({ error: "Enter a valid monthly salary." }, { status: 400 });
    const { data: created, error: createError } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
    if (createError || !created.user) return NextResponse.json({ error: createError?.message || "Could not create authentication account." }, { status: 400 });
    const { data: profile, error: profileError } = await db.from("profiles").upsert({
      id: created.user.id, full_name, email, employee_code, phone: String(b.phone || "").trim() || null,
      department: String(b.department || "").trim() || null, designation: String(b.designation || "").trim() || null,
      monthly_salary: salary, joining_date: b.joining_date || null, role: "employee", is_active: true
    }).select("id,full_name,employee_code,email,phone,department,designation,monthly_salary,joining_date,is_active").single();
    if (profileError) {
      await db.auth.admin.deleteUser(created.user.id);
      return NextResponse.json({ error: profileError.message }, { status: 400 });
    }
    return NextResponse.json(profile, { status: 201 });
  } catch { return NextResponse.json({ error: "Invalid employee details." }, { status: 400 }); }
}
