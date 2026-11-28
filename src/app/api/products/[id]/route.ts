import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const b = await req.json(); const name = String(b.name || "").trim();
  if (!name || name.length > 120) return NextResponse.json({ error: "Item name is required (max 120 characters)." }, { status: 400 });
  const { data: current } = await db.from("products").select("slug").eq("id", id).maybeSingle();
  const { data, error } = await db.from("products").update({ name, description: String(b.description || "").slice(0, 1000), price: String(b.price || "").slice(0, 40), image_url: String(b.image_url || ""), image_alt: String(b.image_alt || "").slice(0, 160), featured: Boolean(b.featured) }).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const serviceIds = Array.isArray(b.service_ids) ? [...new Set(b.service_ids.filter((x: unknown): x is string => typeof x === "string"))] : [];
  const { error: deleteLinksError } = await db.from("product_services").delete().eq("product_id", id);
  if (deleteLinksError) return NextResponse.json({ error: deleteLinksError.message }, { status: 400 });
  if (serviceIds.length) {
    const { error: linkError } = await db.from("product_services").insert(serviceIds.map((service_id: string) => ({ product_id: id, service_id })));
    if (linkError) return NextResponse.json({ error: linkError.message }, { status: 400 });
  }
  revalidatePath("/"); revalidatePath("/services/[slug]", "page"); if (current?.slug) revalidatePath(`/products/${current.slug}`);
  return NextResponse.json({ ...data, service_ids: serviceIds });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const db = getAdminDb(); if (!db) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const { error } = await db.from("products").delete().eq("id", id); if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/"); revalidatePath("/services/[slug]", "page");
  return NextResponse.json({ ok: true });
}
