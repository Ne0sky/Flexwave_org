import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
export async function PATCH(request: Request, { params }: { params: Promise<{id:string}> }) {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const db=getAdminDb(); if(!db)return NextResponse.json({error:"Server Supabase secret is not configured."},{status:503});
  const {id}=await params; const body=await request.json();
  if(typeof body.is_active!=="boolean")return NextResponse.json({error:"is_active must be a boolean."},{status:400});
  const {error}=await db.from("profiles").update({is_active:body.is_active,updated_at:new Date().toISOString()}).eq("id",id).eq("role","employee");
  if(error)return NextResponse.json({error:error.message},{status:400});
  const {error:authError}=await db.auth.admin.updateUserById(id,{ban_duration:body.is_active?"none":"876000h"});
  if(authError)return NextResponse.json({error:authError.message},{status:400});
  return NextResponse.json({ok:true});
}
