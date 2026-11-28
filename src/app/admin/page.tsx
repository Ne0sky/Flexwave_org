import { redirect } from "next/navigation";
import Link from "next/link";
import { FolderOpen, Image, Package, Users, ExternalLink, CalendarCheck } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { demoServices, demoProducts } from "@/lib/demo-data";
import AdminActions from "./ui";
import ServiceManager from "./service-manager";
import ProductManager from "./product-manager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/login");
  const db = getAdminDb();
  let services = demoServices, products = demoProducts;
  if (db) {
    const [c,p,links] = await Promise.all([db.from("services").select("*").order("sort_order"),db.from("products").select("*").order("sort_order"),db.from("product_services").select("product_id,service_id")]);
    if (c.data) services = c.data as typeof services;
    if (p.data) products = (p.data||[]).map((item:any)=>({...item,service_ids:(links.data||[]).filter((x:any)=>x.product_id===item.id).map((x:any)=>x.service_id)})) as typeof products;
  }
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/" className="wordmark">FLEXWAVE<span>®</span></Link>
      <nav className="admin-nav"><a className="active" href="/admin"><Package size={16}/><span>Overview</span></a><a href="#products"><Image size={16}/><span>Products & images</span></a><a href="#services"><FolderOpen size={16}/><span>Services</span></a><Link href="/admin/employees"><Users size={16}/><span>Employees</span></Link><Link href="/admin/attendance"><CalendarCheck size={16}/><span>Attendance &amp; payroll</span></Link></nav>
      <div style={{marginTop:"auto",display:"grid",gap:12}}><a href="/" target="_blank" className="admin-nav"><ExternalLink size={15}/>View storefront</a><AdminActions mode="logout"/></div>
    </aside>
    <main className="admin-main">
      <div className="admin-top"><div><p>YOUR STORE / CONTROL PANEL</p><h1>Good to see you.</h1></div><Link className="admin-button" href="/"><ExternalLink size={14}/>View site</Link></div>
      <div className="stats"><div className="stat"><span>Services</span><strong>{services.length}</strong></div><div className="stat"><span>Products / gallery items</span><strong>{products.length}</strong></div><div className="stat"><span>Featured items</span><strong>{products.filter(p=>p.featured).length}</strong></div></div>
      <section className="panel" id="services"><h2>Manage services</h2><ServiceManager services={services} products={products}/></section>
      <section className="panel" id="products"><h2>Products & images</h2><ProductManager services={services} products={products}/></section>
      {!db && <p className="hint">Demo mode: connect Supabase and run the SQL schema to persist changes.</p>}
    </main>
  </div>;
}

