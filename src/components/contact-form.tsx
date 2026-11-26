"use client";
import { useState } from "react";
export default function ContactForm() {
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setStatus("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/contact", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not send your message.");
      form.reset(); setStatus("Thanks! Your enquiry has been sent.");
    } catch(err) { setStatus(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <form className="contact-form" onSubmit={submit}><label>Your name<input name="name" required maxLength={100} placeholder="Full name"/></label><label>Email address<input name="email" type="email" required maxLength={200} placeholder="you@example.com"/></label><label>Phone number<input name="phone" maxLength={30} placeholder="Optional"/></label><label>What can we help you with?<textarea name="message" required minLength={10} maxLength={4000} rows={5} placeholder="Tell us a little about your project..."/></label><input name="company" className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"/><button disabled={busy}>{busy ? "SENDING..." : "SEND ENQUIRY"} <span>↗</span></button>{status && <p className="form-status" role="status">{status}</p>}</form>;
}
