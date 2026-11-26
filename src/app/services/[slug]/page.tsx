import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublicDb } from "@/lib/supabase";
import { demoCategories, demoProducts } from "@/lib/demo-data";
import type { Product } from "@/lib/types";

const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export default async function ServicePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; const db=getPublicDb();
 let service:any=null; let items:Product[]=[];
 if(db){
  const {data}=await db.from("services").select("*").eq("slug",slug).maybeSingle(); service=data;
  if(service){const {data:links}=await db.from("product_services").select("product_id").eq("service_id",service.id);const ids=(links||[]).map((x:any)=>x.product_id);if(ids.length){const {data:rows}=await db.from("products").select("*").in("id",ids).order("sort_order");items=(rows||[]) as Product[];}}
 }
 if(!service){const demo=demoCategories.find(s=>s.slug===slug);if(demo){service=demo;items=demoProducts;}}
 if(!service)return <main className="service-detail"><section className="service-empty"><h1>Service not found</h1><Link href="/#services">Back to services</Link></section></main>;
 return <main className="service-detail"><header className="service-detail-head"><Link href="/#services"><ArrowLeft size={18}/> All services</Link><Link href="/#contact">Request a quote <ArrowUpRight size={17}/></Link></header><section className="service-detail-intro"><p className="eyebrow">FLEXWAVE · DESIGN & PRINTING</p><h1>{service.name}</h1><p>{service.description || `Explore Flexwave's work in ${service.name.toLowerCase()}. From concept and production to finishing and installation, we help turn ideas into standout brand experiences.`}</p></section><section className="service-detail-gallery">{items.length?items.map(p=><article key={p.id} className="service-detail-item"><div>{p.image_url?<Image src={p.image_url} alt={p.image_alt||p.name} fill sizes="(max-width:700px) 90vw, 45vw"/>:<span>PROJECT IMAGE</span>}</div><h2>{p.name}</h2><p>{p.description}</p></article>):<div className="service-empty"><h2>Projects coming soon.</h2><p>We’re adding photographs to this service. Check back soon or contact us to discuss your project.</p><Link href="/#contact">Talk to Flexwave <ArrowUpRight size={16}/></Link></div>}</section></main>
}
