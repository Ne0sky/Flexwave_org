
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublicDb } from "@/lib/supabase";
import { demoServices, demoProducts } from "@/lib/demo-data";
import type { Product } from "@/lib/types";

export const revalidate = 300;

export const dynamicParams = true;

export async function generateStaticParams() {
  const db = getPublicDb();

  if (!db) {
    return demoServices.map((service) => ({
      slug: service.slug,
    }));
  }

  const { data, error } = await db
    .from("services")
    .select("slug");

  if (error) {
    console.error("Error generating service pages:", error);
  }

  const services = data?.length ? data : demoServices;

  return services.map((service) => ({
    slug: service.slug,
  }));
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getPublicDb();

  let service: any = null;
  let items: Product[] = [];

  if (db) {
    const { data, error } = await db
      .from("services")
      .select(`
        id,
        name,
        slug,
        description,
        cover_image_url,
        cover_image_alt,
        product_services(
          products(
            id,
            name,
            description,
            image_url,
            image_alt,
            sort_order
          )
        )
      `)
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      console.error("Service fetch error:", error);
    }

    if (data) {
      const {
        product_services: relations,
        ...serviceData
      } = data as any;

      service = serviceData;

      items = (relations || [])
        .map((relation: any) => relation.products)
        .filter(Boolean)
        .sort(
          (a: Product, b: Product) =>
            (a.sort_order || 0) - (b.sort_order || 0)
        );
    }
  }

  // Fallback to demo data if Supabase has no matching service.
  if (!service) {
    const demo = demoServices.find((s) => s.slug === slug);

    if (demo) {
      service = demo;
      items = demoProducts;
    }
  }

  // Service not found.
  if (!service) {
    return (
      <main className="service-detail">
        <section className="service-empty">
          <h1>Service not found</h1>
          <Link href="/#services">Back to services</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="service-detail">
      <header className="service-detail-head">
        <Link href="/#services">
          <ArrowLeft size={18} />
          All services
        </Link>

        <Link href="/#contact">
          Request a quote
          <ArrowUpRight size={17} />
        </Link>
      </header>

      <section className="service-detail-intro">
        <p className="eyebrow">FLEXWAVE · DESIGN & PRINTING</p>

        <h1>{service.name}</h1>

        <p>
          {service.description ||
            `Explore Flexwave's work in ${service.name.toLowerCase()}. From concept and production to finishing and installation, we help turn ideas into standout brand experiences.`}
        </p>

        {service.cover_image_url && (
          <div className="service-detail-cover">
            <Image
              src={service.cover_image_url}
              alt={service.cover_image_alt || service.name}
              fill
              priority
              sizes="(max-width: 700px) 92vw, 760px"
            />
          </div>
        )}
      </section>

      <section className="service-detail-gallery">
        {items.length > 0 ? (
          items.map((p) => (
            <article key={p.id} className="service-detail-item">
              <div>
                {p.image_url ? (
                  <Image
                    src={p.image_url}
                    alt={p.image_alt || p.name}
                    fill
                    sizes="(max-width: 700px) 90vw, 45vw"
                  />
                ) : (
                  <span>PROJECT IMAGE</span>
                )}
              </div>

              <h2>{p.name}</h2>
              <p>{p.description}</p>
            </article>
          ))
        ) : (
          <div className="service-empty">
            <h2>Projects coming soon.</h2>
            <p>
              We’re adding photographs to this service. Check back soon or
              contact us to discuss your project.
            </p>
            <Link href="/#contact">
              Talk to Flexwave
              <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
