import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { slugify } from "@/lib/slug";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Configure Supabase to save items." }, { status: 503 });

  const b = await req.json();
  const name = String(b.name || "").trim();
  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Item name is required (max 120 characters)." }, { status: 400 });
  }

  const { data, error } = await db
    .from("products")
    .insert({
      name,
      slug: slugify(name) + "-" + Date.now().toString(36),
      description: String(b.description || "").slice(0, 1000),
      price: String(b.price || "").slice(0, 40),
      image_url: String(b.image_url || ""),
      image_alt: String(b.image_alt || "").slice(0, 160),
      featured: Boolean(b.featured),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const serviceIds = Array.isArray(b.service_ids)
    ? [...new Set(b.service_ids.filter((x: unknown): x is string => typeof x === "string"))]
    : [];

  if (serviceIds.length) {
    const { error: linkError } = await db
      .from("product_services")
      .insert(serviceIds.map((service_id) => ({ product_id: data.id, service_id })));

    if (linkError) {
      await db.from("products").delete().eq("id", data.id);
      return NextResponse.json({ error: linkError.message }, { status: 400 });
    }
  }

  revalidatePath("/"); revalidatePath("/services/[slug]", "page");
  return NextResponse.json(data, { status: 201 });
}