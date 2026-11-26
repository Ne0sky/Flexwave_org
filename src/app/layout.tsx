import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://flexwave.netlify.app"),
  title: {
    default: "FLEXwave | Printing, Signage, Branding & Fabrication in Kolkata",
    template: "%s | FLEXwave Design & Printing"
  },
  description: "FLEXwave is a Kolkata-based design, printing, signage, branding and fabrication partner. Explore digital and offset printing, LED signs, ACP work, indoor and outdoor branding, event graphics and custom displays. Projects across India.",
  keywords: [
    "printing services in Kolkata", "signage company in Kolkata", "branding agency Kolkata",
    "ACP fabrication Kolkata", "LED signage", "glow sign board", "3D lettering",
    "indoor outdoor branding", "digital printing", "offset printing", "UV printing",
    "vinyl printing", "vehicle branding", "wall graphics", "event branding",
    "hoardings and banners", "commercial fabrication", "FLEXwave"
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "FLEXwave Design & Printing",
    title: "FLEXwave | Design, Printing, Branding & Fabrication",
    description: "From print campaigns and custom signage to complete brand environments and fabrication. FLEXwave brings ideas into impact.",
    images: [{ url: "/flexwave-logo.png", alt: "FLEXwave Design & Printing" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "FLEXwave | Design, Printing, Branding & Fabrication",
    description: "Creative print, signage, branding and fabrication solutions from Kolkata, serving projects across India."
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "FLEXwave Design & Printing",
    description: "Design, printing, signage, branding and fabrication services.",
    telephone: "+91-9748534945",
    email: "flexwave17@gmail.com",
    address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressRegion: "West Bengal", addressCountry: "IN" },
    areaServed: { "@type": "Country", name: "India" },
    url: "https://flexwave.netlify.app"
  };
  return <html lang="en"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} /></body></html>;
}
