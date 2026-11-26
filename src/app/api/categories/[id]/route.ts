import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminDb } from "@/lib/supabase";
export async function DELETE(_req:Request,{params}:{params:Promise<{id:string}>}) {
 if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const {id}=await params;const db=getAdminDb();if(!db)return NextResponse.json({error:"Supabase is not configured."},{status:503});
 const {error}=await db.from("categories").delete().eq("id",id);if(error)return NextResponse.json({error:error.message},{status:400});
 return NextResponse.json({ok:true});
}
