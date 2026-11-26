import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Plus, Phone, Mail, MapPin, Sparkles } from "lucide-react";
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

export default async function Home() {
  const { services: managedServices, products } = await portfolio();
  const serviceCards = managedServices.length ? managedServices : services;
  const projectCards = products;
  return <main>
    <header className="site-header">
      <Link href="#home" className="brand-logo"><Image src="/flexwave-logo.png" alt="FLEXwave Design & Printing" width={250} height={112} priority/></Link>
      <nav><a href="#home">HOME</a><a href="#services">SERVICES</a><a href="#about">ABOUT</a><a href="#services">WORK</a><a href="#contact">CONTACT</a></nav>
      <details className="mobile-menu"><summary>MENU</summary><div><a href="#home">HOME</a><a href="#services">SERVICES</a><a href="#about">ABOUT</a><a href="#services">WORK</a><a href="#contact">CONTACT</a></div></details>
      <a className="mobile-contact" href="#contact">GET A QUOTE <ArrowUpRight size={16}/></a>
    </header>

    
<section className="hero hero-creative" id="home">
  <div className="hero-copy">
    <p className="eyebrow">
      <Sparkles size={16} />
      KOLKATA'S CREATIVE PRINT & BRANDING STUDIO
    </p>

    <h1>
      WE MAKE<br />
      BRANDS<br />
      IMPOSSIBLE TO<br />
      <span className="hero-highlight">IGNORE<span className="hero-period">.</span></span>
    </h1>

    <p className="hero-specialty">
      THINK IT. DESIGN IT. PRINT IT. BUILD IT.
    </p>

    <p className="hero-description">
      From bold creative ideas to brilliant print and standout spaces.
      We turn businesses into brands people notice, remember and love.
    </p>

    <div className="hero-actions">
      <a className="outline-button" href="#contact">
        LET'S CREATE SOMETHING <ArrowUpRight size={19} />
      </a>
      <a className="text-link" href="#services">
        EXPLORE OUR WORK <ArrowDown size={16} />
      </a>
    </div>

    <div className="hero-proof">
      <strong>1998<span>—</span></strong>
      <span>27+ YEARS OF<br />MAKING IDEAS REAL</span>
      <i></i>
      <span>DESIGN · PRINT<br />FABRICATION · INSTALLATION</span>
    </div>
  </div>

  <div className="hero-art hero-creative-art">

    {/* Colourful background elements */}
    <div className="creative-orb orb-orange"></div>
    <div className="creative-orb orb-blue"></div>
    <div className="creative-orb orb-purple"></div>
    <div className="creative-star">✳</div>
    <div className="creative-plus">+</div>

    {/* Large background typography */}
    <div className="creative-back-text">
      MAKE<br />NOISE.
    </div>

    {/* Main project photograph */}
    <div className="creative-image-main">
      <Image
        src="/econest-hotel-sign.webp"
        alt="ECONEST HOTEL illuminated signage project by FLEXwave"
        fill
        priority
        sizes="(max-width: 800px) 85vw, 42vw"
      />
      <div className="creative-image-tag">
        <span>01</span> BRANDING THAT STANDS OUT
      </div>
    </div>

    {/* Secondary overlapping photograph */}
    <div className="creative-image-secondary">
      <Image
        src="/dada-bhai-biryani-sign.webp"
        alt="Dada Bhai Biryani storefront branding by FLEXwave"
        fill
        priority
        sizes="(max-width: 800px) 60vw, 27vw"
      />
      <div className="creative-image-tag">
        <span>02</span> RETAIL IDENTITY
      </div>
    </div>

    {/* Floating graphic elements */}
    <div className="creative-sticker">
      <span>GOOD</span>
      <strong>IDEAS</strong>
      <span>DESERVE TO BE SEEN.</span>
    </div>

    <div className="creative-year">
      <span>CREATING SINCE</span>
      <strong>'98</strong>
    </div>

    <div className="creative-bottom-note">
      IDEAS INTO REALITY <ArrowUpRight size={16}/>
    </div>
  </div>

  <a className="scroll-down" href="#services">
    SCROLL TO EXPLORE <ArrowDown size={15}/>
  </a>
</section>


    <section className="section services-section" id="services"><div className="section-title"><p>FROM FIRST IMPRESSION TO FINAL INSTALLATION</p><h2>DESIGN, PRINTING & BRANDING SERVICES</h2><span className="section-intro">One creative and production partner for print, signage, brand environments and custom fabrication.</span></div><div className="service-grid">{serviceCards.map((s:any,i)=><Link href={`/services/${s.slug || s.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}`} className="service-card service-card-link" key={s.id || s.title}><div className={`service-photo service-photo-${i+1}`}>{(() => { const assignedProject = products.find((project) => project.service_ids?.includes(s.id) && project.image_url); return assignedProject?.image_url ? <Image src={assignedProject.image_url} alt={assignedProject.image_alt || `${s.name || s.title} project by Flexwave`} fill sizes="(max-width: 800px) 90vw, 30vw" loading="lazy"/> : <span className="service-art-label">0{i+1} / FLEXWAVE SERVICES</span>; })()}</div><h3>{s.name || s.title}</h3><p>{s.description}</p><span className="service-cta">VIEW WORK <ArrowUpRight size={16}/></span></Link>)}</div></section>

    <section className="about-section" id="about"><div className="section-title"><p>OUR STORY · BUILT OVER DECADES</p><h2>THE PEOPLE BEHIND THE PRINT</h2></div><div className="about-inner founder-inner"><FounderSlider/><div className="founder-story"><p className="eyebrow">A JOURNEY THAT BEGAN IN 1998</p><h3>Built together. Driven by craft. Growing with every idea.</h3><p className="about-copy">FLEXwave’s journey began in 1998 with Samir Dey and the craft of screen printing. What started with a passion for print has grown into a complete design, printing, signage, branding and fabrication business.</p><p className="about-copy">Today, Samir Dey, Founder, and Annapurna Dey, Proprietor, lead the business together. Their shared commitment to quality, dependable workmanship and lasting relationships continues to shape every project — from the first creative idea to the final installation.</p><p className="about-copy">We believe great work comes from experience, care and the people behind it.</p><div className="stats"><div><strong>1998</strong><span>OUR BEGINNING</span></div><div><strong>25+ yrs</strong><span>CRAFT & EXPERIENCE</span></div></div></div></div></section>

    

    <section className="clients-section"><div className="section-title"><p>TRUSTED TO DELIVER</p><h2>OUR CLIENTS</h2></div><div className="client-strip">{clients.map(c=><span key={c}>{c}</span>)}</div></section>

    <section className="section faq-section"><div className="section-title"><p>COMMON QUESTIONS OUR CLIENTS ASK</p><h2>FAQS.</h2></div><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<Plus size={21}/></summary><p>{a}</p></details>)}</div></section>

    <section className="contact-section" id="contact"><div className="contact-heading"><p className="eyebrow">YOUR BRAND DESERVES TO BE SEEN</p><h2>Let’s make<br/>something memorable.</h2><p>Need printing, signage, ACP work, retail branding or a complete brand installation? Tell us about your project and the FLEXwave team will get in touch.</p><div className="contact-details"><a href="tel:9748534945"><Phone size={18}/>9748534945</a><a href="mailto:flexwave17@gmail.com"><Mail size={18}/>flexwave17@gmail.com</a><span><MapPin size={18}/>Serving projects across India</span></div></div><ContactForm/></section>

    <footer className="site-footer"><Link href="#home" className="brand-logo"><Image src="/flexwave-logo.png" alt="FLEXwave" width={180} height={80}/></Link><p>Design · Printing · Branding · Fabrication<br/>From concept to installation.</p><div><a href="tel:9748534945">9748534945</a><a href="mailto:flexwave17@gmail.com">flexwave17@gmail.com</a><Link href="/login">ADMIN LOGIN</Link></div><small>© {new Date().getFullYear()} FLEXwave. All rights reserved.</small></footer>
  </main>;
}
