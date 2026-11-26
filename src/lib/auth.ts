import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export type AppRole = "admin" | "employee";
export type AppProfile = {
  id: string; full_name: string; employee_code: string | null; phone: string | null;
  role: AppRole; is_active: boolean; department: string | null; designation: string | null;
  monthly_salary: number | null; joining_date: string | null;
};

export async function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); }
        catch { /* Server Components cannot write cookies; middleware refreshes sessions. */ }
      }
    }
  });
}

export async function getCurrentProfile(): Promise<AppProfile | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!data || !data.is_active) return null;
  return data as AppProfile;
}

export async function isAdmin() {
  const profile = await getCurrentProfile();
  return profile?.role === "admin";
}
export async function isEmployee() {
  const profile = await getCurrentProfile();
  return profile?.role === "employee";
}