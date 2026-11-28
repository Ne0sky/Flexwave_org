import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Plus, Phone, Mail, MapPin, Sparkles, Layers } from "lucide-react";
import { site } from "@/lib/site";
import { Suspense } from "react";
import {
  HomeServices,
  HomeServicesSkeleton,
} from "@/components/home-services";
import ContactForm from "@/components/contact-form";
import FounderSlider from "@/components/founder-slider";

export const revalidate = 60;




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
            Design, Print &amp;{" "} Signage. 
            Built to
            <span className="prism-text"> Stand Out.</span>{" "}
            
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

  <Suspense fallback={<HomeServicesSkeleton />}>
  <HomeServices />
</Suspense>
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