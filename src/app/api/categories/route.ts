import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
import { slugify } from "@/lib/slug";
export async function POST(req:Request) {
 if(!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
 const db=getAdminDb(); if(!db) return NextResponse.json({error:"Configure Supabase to save categories."},{status:503});
 const body=await req.json(); const name=String(body.name||"").trim();
 if(!name||name.length>80) return NextResponse.json({error:"Category name is required (max 80 characters)."},{status:400});
 const {data,error}=await db.from("categories").insert({name,slug:slugify(name),description:String(body.description||"").slice(0,240)}).select().single();
 if(error)return NextResponse.json({error:error.message},{status:400});
 return NextResponse.json(data,{status:201});
}
