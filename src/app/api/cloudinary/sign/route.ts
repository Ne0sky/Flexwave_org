import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { isAdmin } from "@/lib/auth";

export async function POST(req:Request) {
 if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME;
 const apiKey=process.env.CLOUDINARY_API_KEY;
 const apiSecret=process.env.CLOUDINARY_API_SECRET;
 if(!cloudName||!apiKey||!apiSecret)return NextResponse.json({error:"Cloudinary environment variables are missing."},{status:503});
 const body=await req.json();const folder=String(body.folder||"flexwave").replace(/[^a-zA-Z0-9_/-]/g,"").slice(0,80);
 const timestamp=Math.floor(Date.now()/1000);
 const params=`folder=${folder}&timestamp=${timestamp}${apiSecret}`;
 const signature=createHash("sha1").update(params).digest("hex");
 return NextResponse.json({cloudName,apiKey,timestamp,signature,folder});
}
