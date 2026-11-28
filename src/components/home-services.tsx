
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublicDb } from "@/lib/supabase";
import { demoServices } from "@/lib/demo-data";
import type { Service, Product } from "@/lib/types";

export async function HomeServices() {
  const db = getPublicDb();

  let managedServices: Service[] = demoServices;
  let products: Product[] = [];

  if (db) {
    const [servicesResult, productsResult] = await Promise.all([
      db
        .from("services")
        .select(`
          id,
          name,
          slug,
          description,
          cover_image_url,
          cover_image_alt,
          sort_order
        `)
        .order("sort_order"),

      db
        .from("products")
        .select(`
          id,
          image_url,
          image_alt,
          sort_order,
          product_services(service_id)
        `)
        .order("sort_order"),
    ]);

    if (servicesResult.error) {
      console.error("Homepage services error:", servicesResult.error);
    }

    if (productsResult.error) {
      console.error("Homepage products error:", productsResult.error);
    }

    if (servicesResult.data?.length) {
      managedServices = servicesResult.data as Service[];
    }

    products = (productsResult.data || []).map((item: any) => ({
      ...item,
      service_ids: (item.product_services || []).map(
        (link: { service_id: string }) => link.service_id
      ),
    })) as Product[];
  }

  return (
    <section className="section services-section" id="services">
      <div className="section-title">
        <p>FROM FIRST IMPRESSION TO FINAL INSTALLATION</p>
        <h2>DESIGN, PRINTING & BRANDING SERVICES</h2>
        <span className="section-intro">
          One creative and production partner for print, signage,
          brand environments and custom fabrication.
        </span>
      </div>

      <div className="service-grid">
        {managedServices.map((s: any, i: number) => {
          const assignedProject = products.find(
            (project) =>
              project.service_ids?.includes(s.id) && project.image_url
          );

          const coverUrl = s.cover_image_url || assignedProject?.image_url;

          const coverAlt =
            s.cover_image_alt ||
            assignedProject?.image_alt ||
            `${s.name} project by Flexwave`;

          const slug =
            s.slug ||
            s.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");

          return (
            <Link
              href={`/services/${slug}`}
              className="service-card service-card-link"
              key={s.id || s.name}
            >
              <div className={`service-photo service-photo-${i + 1}`}>
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt={coverAlt}
                    fill
                    sizes="(max-width: 800px) 90vw, 30vw"
                  />
                ) : (
                  <span className="service-art-label">
                    0{i + 1} / FLEXWAVE SERVICES
                  </span>
                )}
              </div>

              <h3>{s.name}</h3>
              <p>{s.description}</p>

              <span className="service-cta">
                VIEW WORK <ArrowUpRight size={16} />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function HomeServicesSkeleton() {
  return (
    <section className="section services-section" id="services">
      <div className="section-title">
        <p>FROM FIRST IMPRESSION TO FINAL INSTALLATION</p>
        <h2>DESIGN, PRINTING & BRANDING SERVICES</h2>
        <span className="section-intro">
          One creative and production partner for print, signage,
          brand environments and custom fabrication.
        </span>
      </div>

      <div className="service-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="services-loading-card" key={index}>
            <div className="services-loading-image" />
            <div className="services-loading-title" />
            <div className="services-loading-description" />
            <div className="services-loading-description short" />
          </div>
        ))}
      </div>
    </section>
  );
}
