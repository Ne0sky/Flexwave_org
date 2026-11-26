"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const founders = [
  {
    name: "Samir Dey",
    role: "FOUNDER",
    image: "/samir-dey-bw.jpg",
    alt: "Samir Dey, founder of FLEXwave Design and Printing",
    note: "From screen printing in 1998 to building a complete design, printing and fabrication business."
  },
  {
    name: "Annapurna Dey",
    role: "PROPRIETOR",
    image: "/annapurna-dey-bw.jpg",
    alt: "Annapurna Dey, proprietor of FLEXwave Design and Printing",
    note: "A driving force behind the business, building FLEXwave together with Samir Dey."
  }
];

export default function FounderSlider() {
  const [active, setActive] = useState(0);
  const founder = founders[active];
  const move = (direction: number) => setActive((current) => (current + direction + founders.length) % founders.length);

  return (
    <div className="founder-slider" aria-label="Meet the people behind FLEXwave">
      <div className="founder-slide" aria-live="polite">
        <div className="founder-slide-photo">
          <Image key={founder.image} src={founder.image} alt={founder.alt} fill priority sizes="(max-width: 700px) 90vw, 42vw" />
          <div className="founder-caption"><strong>{founder.name}</strong><span>{founder.role}</span></div>
          <span className="founder-slide-count">0{active + 1} <i>/</i> 02</span>
        </div>
        <div className="founder-slide-note"><span>THE PEOPLE BEHIND THE PRINT</span><p>{founder.note}</p></div>
      </div>
      <div className="founder-slider-controls">
        <div className="founder-slider-dots" aria-label="Choose a founder">
          {founders.map((item, index) => <button key={item.name} type="button" className={active === index ? "active" : ""} onClick={() => setActive(index)} aria-label={`Show ${item.name}`} aria-pressed={active === index} />)}
        </div>
        <div className="founder-slider-arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Previous founder"><ArrowLeft size={19}/></button>
          <button type="button" onClick={() => move(1)} aria-label="Next founder"><ArrowRight size={19}/></button>
        </div>
      </div>
    </div>
  );
}
