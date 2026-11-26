import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { slugify } from "@/lib/slug";
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase server credentials are missing. Configure SUPABASE_SECRET_KEY in Vercel." }, { status: 503 });
  const b = await req.json(); const name = String(b.name || "").trim();
  if (!name || name.length > 120) return NextResponse.json({ error: "Service name is required (max 120 characters)." }, { status: 400 });
  const { data, error } = await db.from("services").insert({ name, slug: slugify(name), description: String(b.description || "").slice(0, 500) }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
