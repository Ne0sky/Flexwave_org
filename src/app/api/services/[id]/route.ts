import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase server credentials are missing." }, { status: 503 });
  const { id } = await params; const b = await req.json();
  const name = String(b.name || "").trim();
  if (!name || name.length > 120) return NextResponse.json({ error: "Service name is required (max 120 characters)." }, { status: 400 });
  const { data: current } = await db.from("services").select("slug").eq("id", id).maybeSingle();
  const { data, error } = await db.from("services").update({ name, description: String(b.description || "").slice(0, 500), cover_image_url: String(b.cover_image_url || ""), cover_image_alt: String(b.cover_image_alt || name).slice(0, 160) }).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/"); revalidatePath("/services/[slug]", "page"); if (current?.slug) revalidatePath(`/services/${current.slug}`);
  return NextResponse.json(data);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase server credentials are missing." }, { status: 503 });
  const { id } = await params; const { error } = await db.from("services").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/"); revalidatePath("/services/[slug]", "page");
  return NextResponse.json({ ok: true });
}
