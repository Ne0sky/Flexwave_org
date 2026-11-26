import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) { const missing = [!url ? "NEXT_PUBLIC_SUPABASE_URL" : null, !key ? "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)" : null].filter(Boolean); return NextResponse.json({ error: `Supabase authentication is not configured. Missing environment variable(s): ${missing.join(", ")}. Add them in Vercel → Project → Settings → Environment Variables, then redeploy.` }, { status: 503 }); }
    const pendingCookies: Array<{name:string;value:string;options?:any}> = [];
    const supabase = createServerClient(url, key, { cookies: {
      getAll: () => request.cookies.getAll(),
     setAll: (items: Array<{
  name: string;
  value: string;
  options?: any;
}>) => pendingCookies.push(...items)
    }});
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Could not verify your account." }, { status: 401 });
    const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
    if (!profile?.is_active) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: "Your account is not active. Contact the administrator." }, { status: 403 });
    }
    const response = NextResponse.json({ ok: true, role: profile.role });
    pendingCookies.forEach(({name,value,options}) => response.cookies.set(name,value,options));
    return response;
  } catch { return NextResponse.json({ error: "Invalid login request." }, { status: 400 }); }
}
