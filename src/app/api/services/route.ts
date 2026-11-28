
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { slugify } from "@/lib/slug";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminDb();

  if (!db) {
    return NextResponse.json(
      {
        error:
          "Supabase server credentials are missing. Configure SUPABASE_SECRET_KEY in Vercel.",
      },
      { status: 503 }
    );
  }

  const b = await req.json();
  const name = String(b.name || "").trim();

  if (!name || name.length > 120) {
    return NextResponse.json(
      { error: "Service name is required (max 120 characters)." },
      { status: 400 }
    );
  }

  // Append the new service after the existing services.
  const { data: lastService, error: orderError } = await db
    .from("services")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    return NextResponse.json(
      { error: orderError.message },
      { status: 400 }
    );
  }

  const nextOrder = Number(lastService?.sort_order ?? -1) + 1;

  const { data, error } = await db
    .from("services")
    .insert({
      name,
      slug: slugify(name),
      description: String(b.description || "").slice(0, 500),
      cover_image_url: String(b.cover_image_url || ""),
      cover_image_alt: String(b.cover_image_alt || name).slice(0, 160),
      sort_order: nextOrder,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/");
  revalidatePath("/services/[slug]", "page");

  return NextResponse.json(data, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminDb();

  if (!db) {
    return NextResponse.json(
      { error: "Supabase server credentials are missing." },
      { status: 503 }
    );
  }

  const body = await req.json();
  const orderedIds = body.orderedIds;

  if (
    !Array.isArray(orderedIds) ||
    !orderedIds.every((id) => typeof id === "string") ||
    new Set(orderedIds).size !== orderedIds.length
  ) {
    return NextResponse.json(
      { error: "Invalid service order." },
      { status: 400 }
    );
  }

  // Confirm that the submitted IDs represent the current service list.
  const { data: existing, error: fetchError } = await db
    .from("services")
    .select("id");

  if (fetchError) {
    return NextResponse.json(
      { error: fetchError.message },
      { status: 400 }
    );
  }

  const existingIds = new Set((existing || []).map((service) => service.id));

  if (
    orderedIds.length !== existingIds.size ||
    orderedIds.some((id: string) => !existingIds.has(id))
  ) {
    return NextResponse.json(
      { error: "The service list has changed. Refresh and try again." },
      { status: 409 }
    );
  }

  // Persist the new position of every service.
  const results = await Promise.all(
    orderedIds.map((id: string, index: number) =>
      db
        .from("services")
        .update({ sort_order: index })
        .eq("id", id)
    )
  );

  const failedUpdate = results.find((result) => result.error);

  if (failedUpdate?.error) {
    return NextResponse.json(
      { error: failedUpdate.error.message },
      { status: 400 }
    );
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({
    success: true,
    message: "Service order saved.",
  });
}
