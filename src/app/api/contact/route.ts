import { NextResponse } from "next/server";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.company) return NextResponse.json({ ok: true }); // honeypot
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const message = String(body.message || "").trim();
    if (!name || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 200 || message.length < 10 || message.length > 4000) {
      return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });
    }
    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL) {
      return NextResponse.json({ error: "Email delivery is not configured yet. Please email flexwave17@gmail.com directly." }, { status: 503 });
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: ["mailmeakash2@gmail.com"],
        reply_to: email,
        subject: `Website enquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\n\nMessage:\n${message}`
      })
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Resend API Error:", response.status, errorData);
      return NextResponse.json(
        { error: "Email provider could not send the message.", details: errorData },
        { status: 502 }
      );
    };
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request. Please try again." }, { status: 400 });
  }
}
