import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Plus, Phone, Mail, MapPin, Sparkles, Layers } from "lucide-react";
import { site } from "@/lib/site";
import { demoCategories, demoProducts } from "@/lib/demo-data";
import { getPublicDb } from "@/lib/supabase";
import type { Service, Product } from "@/lib/types";
import ContactForm from "@/components/contact-form";
import FounderSlider from "@/components/founder-slider";

export const revalidate = 60;

async function portfolio() {
  const db = getPublicDb();
  if (!db) return { services: demoCategories, products: demoProducts };
  const [s, p, links] = await Promise.all([
    db.from("services").select("*").order("sort_order"),
    db.from("products").select("*").order("sort_order"),
    db.from("product_services").select("product_id,service_id")
  ]);
  const products = (p.data || []).map((item: any) => ({ ...item, service_ids: (links.data || []).filter((x: any) => x.product_id === item.id).map((x: any) => x.service_id) })) as Product[];
  return { services: (s.data?.length ? s.data : demoCategories) as Service[], products };
}

const services = [
  { title: "Digital, Offset & Large-Format Printing", description: "Digital, offset, flex, vinyl, solvent and UV printing for campaigns, storefronts and everyday business needs.", image: "", alt: "Commercial digital and large-format printing" },
  { title: "Signage & Display Solutions", description: "Custom-designed signs and display systems that make your business easy to find, recognise and remember.", image: "", alt: "Custom signage and display solutions" },
  { title: "Indoor & Outdoor Branding", description: "Consistent brand experiences across interiors, exteriors, retail spaces and multiple business locations.", image: "", alt: "Indoor and outdoor brand installations" },
  { title: "ACP Fabrication & Installation", description: "ACP sheet fabrication, cladding and professional installation for durable, polished commercial spaces.", image: "", alt: "ACP sheet fabrication and installation" },
  { title: "LED, Glow Signs & 3D Lettering", description: "High-impact illuminated signs, glow sign boards, LED signage and dimensional lettering.", image: "", alt: "LED illuminated signage and 3D lettering" },
  { title: "Hoardings, Banners & Promotions", description: "Hoardings, banners, posters and promotional displays designed to get your message noticed.", image: "", alt: "Hoardings banners and promotional displays" },
  { title: "Office, Wall & Vehicle Branding", description: "Branded workplaces, wall graphics and vehicle graphics that carry your identity everywhere.", image: "", alt: "Office branding wall graphics and vehicle branding" },
  { title: "Event Branding & Decoration", description: "Event backdrops, venue branding, decorative graphics and promotional materials for memorable experiences.", image: "", alt: "Event branding decoration and promotional materials" },
  { title: "Advertising & Fabrication Support", description: "A flexible partner for allied advertising, custom print production and fabrication requirements.", image: "", alt: "Advertising printing and fabrication services" }
];
const faqs = [
  ["Is maintenance and repair included in the services you provide?", "Please contact our team to discuss maintenance and repair requirements for your project."],
  ["Do you do installations of signage in any state of India?", "Flexwave provides signage and fabrication solutions for projects across India. Contact us to discuss your location and requirements."],
  ["Do you provide highest quality materials?", "We focus on quality materials and workmanship across our signage and fabrication projects."]
];
const clients = ["ECONEST HOTEL", "BHAWANI GROUP", "ESSAR", "ETHNOTEL", "kinley", "SONALIKA", "MERIDIAN GROUP"];
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "FLEXwave Design & Printing",
  description: "Kolkata's premier design, commercial printing, and custom signage fabrication agency serving corporate and retail brands across India since 1998.",
  foundingDate: "1998",
  telephone: "+91-9748534945",
  email: "flexwave17@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kolkata",
    addressRegion: "West Bengal",
    addressCountry: "IN"
  },
  areaServed: ["Kolkata", "West Bengal", "India"]
};

export default async function Home() {
  const { services: managedServices, products } = await portfolio();
  const serviceCards = managedServices.length ? managedServices : services;
  const projectCards = products;
  return <main>
    <header className="site-header">
      <Link href="#home" className="brand-logo"><Image src="/flexwave-logo.png" alt="FLEXwave Design & Printing" width={250} height={112} priority/></Link>
      <nav>
        <Link href="#home">HOME</Link>
        <Link href="#services">SERVICES</Link>
        <Link href="#about">ABOUT</Link>
        <Link href="#services">WORK</Link>
        <Link href="#contact">CONTACT</Link>
      </nav>
      <details className="mobile-menu">
        <summary>MENU</summary>
        <div>
          <Link href="#home">HOME</Link>
          <Link href="#services">SERVICES</Link>
          <Link href="#about">ABOUT</Link>
          <Link href="#services">WORK</Link>
          <Link href="#contact">CONTACT</Link>
        </div>
      </details>
      <Link className="mobile-contact" href="#contact">GET A QUOTE <ArrowUpRight size={16}/></Link>
    </header>

    <section className="hero" id="home" aria-label="FLEXwave Kolkata Signage & Print Agency">
      {/* Prismatic X geometric watermark echoing the FLEXwave logo */}
      <div className="hero-prism-bg" aria-hidden="true">
        <svg viewBox="0 0 400 400" fill="none">
          <defs>
            <linearGradient id="prism1" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00A99D" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#F7941D" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#E61E6E" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="prism2" x1="400" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7941D" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#E61E6E" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#00A99D" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          <path d="M40 20H125L360 380H275L40 20Z" fill="url(#prism1)" />
          <path d="M360 20H275L40 380H125L360 20Z" fill="url(#prism2)" />
        </svg>
      </div>

      <div className="hero-inner">
        {/* Left Column: SEO-rich Corporate Agency Copy */}
        <div className="hero-copy">
          <div className="hero-badge">
            <span className="prism-dot" />
            <span>KOLKATA’S PREMIER BRANDING AGENCY · SINCE 1998</span>
          </div>

          <h1>
            Design, Print &amp;{" "}
            <span className="prism-text">Signage Fabrication</span>{" "}
            Built to Command Attention.
          </h1>

          <p className="hero-lead">
            Based in <strong>Kolkata</strong> with over 27 years of execution excellence,{" "}
            <strong>FLEXwave</strong> partners with leading enterprises to engineer architectural
            signage, high-impact commercial print, and turnkey retail branding across India.
          </p>

          <div className="hero-actions">
            <Link className="primary-cta" href="#contact">
              <span>Start Your Project</span>
              <ArrowUpRight size={19} />
            </Link>
            <Link className="secondary-cta" href="#portfolio">
              <span>Explore Work</span>
            </Link>
          </div>

          <div className="hero-metrics" aria-label="Agency Credentials">
            <div className="metric-item">
              <strong>1998</strong>
              <span>Established in Kolkata</span>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <strong>27+ Yrs</strong>
              <span>Fabrication Mastery</span>
            </div>
            <div className="metric-divider" />
            <div className="metric-item">
              <strong>PAN-India</strong>
              <span>Turnkey Rollouts</span>
            </div>
          </div>
        </div>

        {/* Right Column: Corporate Agency Visual Showcase */}
        <div className="hero-showcase">
          <div className="showcase-frame">
            <div className="collage-card collage-main relative overflow-hidden">
              <Image
                src="https://res.cloudinary.com/bydvedgt/image/upload/f_auto/q_auto/flexwave/aaha5otztiwxpcjmyxmm.jpg"
                alt="Architectural 3D LED Signage by FLEXwave"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="card-tag relative z-10">01 / ARCHITECTURAL SIGNAGE</div>
            </div>

            <div className="collage-card collage-sub-top relative overflow-hidden">
              <Image
                src="https://res.cloudinary.com/bydvedgt/image/upload/v1795741470/flexwave/jt8khlxfjiduvahz547g.jpg"
                alt="Commercial Print and ACP Fabrication by FLEXwave"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover"
              />
              <div className="card-tag relative z-10">02 / COMMERCIAL PRINT</div>
            </div>

            <div className="collage-card collage-sub-bottom relative overflow-hidden">
              <Image
                src="https://res.cloudinary.com/bydvedgt/image/upload/v1795743776/flexwave/j9cypqsc9p4mz0smr8tu.jpg"
                alt="Inshop and Retail Branding Display by FLEXwave"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover"
              />
              <div className="card-tag relative z-10">03 / INSHOP BRANDING</div>
            </div>

            <div className="agency-floating-card">
              <div className="floating-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>End-to-End Production</strong>
                <span>Concept · Precision Print · Structural Installation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Link className="scroll-down" href="#services" aria-label="Scroll to Services">
        <span>DISCOVER OUR CAPABILITIES</span>
        <ArrowDown size={15} />
      </Link>
    </section>

    <section className="section services-section" id="services"><div className="section-title"><p>FROM FIRST IMPRESSION TO FINAL INSTALLATION</p><h2>DESIGN, PRINTING & BRANDING SERVICES</h2><span className="section-intro">One creative and production partner for print, signage, brand environments and custom fabrication.</span></div><div className="service-grid">{serviceCards.map((s:any,i)=><Link href={`/services/${s.slug || s.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}`} className="service-card service-card-link" key={s.id || s.title}><div className={`service-photo service-photo-${i+1}`}>{(() => { const assignedProject = products.find((project) => project.service_ids?.includes(s.id) && project.image_url); return assignedProject?.image_url ? <Image src={assignedProject.image_url} alt={assignedProject.image_alt || `${s.name || s.title} project by Flexwave`} fill sizes="(max-width: 800px) 90vw, 30vw" loading="lazy"/> : <span className="service-art-label">0{i+1} / FLEXWAVE SERVICES</span>; })()}</div><h3>{s.name || s.title}</h3><p>{s.description}</p><span className="service-cta">VIEW WORK <ArrowUpRight size={16}/></span></Link>)}</div></section>

    <section className="about-section" id="about"><div className="section-title"><p>OUR STORY · BUILT OVER DECADES</p><h2>THE PEOPLE BEHIND THE PRINT</h2></div><div className="about-inner founder-inner"><FounderSlider/><div className="founder-story"><p className="eyebrow">A JOURNEY THAT BEGAN IN 1998</p><h3>Built together. Driven by craft. Growing with every idea.</h3><p className="about-copy">FLEXwave’s journey began in 1998 with Samir Dey and the craft of screen printing. What started with a passion for print has grown into a complete design, printing, signage, branding and fabrication business.</p><p className="about-copy">Today, Samir Dey, Founder, and Annapurna Dey, Proprietor, lead the business together. Their shared commitment to quality, dependable workmanship and lasting relationships continues to shape every project — from the first creative idea to the final installation.</p><p className="about-copy">We believe great work comes from experience, care and the people behind it.</p><div className="stats"><div><strong>1998</strong><span>OUR BEGINNING</span></div><div><strong>25+ yrs</strong><span>CRAFT & EXPERIENCE</span></div></div></div></div></section>

    <section className="clients-section"><div className="section-title"><p>TRUSTED TO DELIVER</p><h2>OUR CLIENTS</h2></div><div className="client-strip">{clients.map(c=><span key={c}>{c}</span>)}</div></section>

    <section className="section faq-section"><div className="section-title"><p>COMMON QUESTIONS OUR CLIENTS ASK</p><h2>FAQS.</h2></div><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<Plus size={21}/></summary><p>{a}</p></details>)}</div></section>

    <section className="contact-section" id="contact">
      <div className="contact-heading">
        <p className="eyebrow">YOUR BRAND DESERVES TO BE SEEN</p>
        <h2>Let’s make<br/>something memorable.</h2>
        <p>Need printing, signage, ACP work, retail branding or a complete brand installation? Tell us about your project and the FLEXwave team will get in touch.</p>
        <div className="contact-details">
          <Link href="tel:9748534945"><Phone size={18}/>9748534945</Link>
          <Link href="mailto:flexwave17@gmail.com"><Mail size={18}/>flexwave17@gmail.com</Link>
          <span><MapPin size={18}/>Serving projects across India</span>
        </div>
      </div>
      <ContactForm/>
    </section>

    <footer className="site-footer">
      <Link href="#home" className="brand-logo"><Image src="/flexwave-logo.png" alt="FLEXwave" width={180} height={80}/></Link>
      <p>Design · Printing · Branding · Fabrication<br/>From concept to installation.</p>
      <div>
        <Link href="tel:9748534945">9748534945</Link>
        <Link href="mailto:flexwave17@gmail.com">flexwave17@gmail.com</Link>
        <Link href="/login">ADMIN LOGIN</Link>
      </div>
      <small>© {new Date().getFullYear()} FLEXwave. All rights reserved.</small>
    </footer>
  </main>;
}