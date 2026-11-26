import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase server credentials are missing." }, { status: 503 });
  const { id } = await params; const { error } = await db.from("services").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
