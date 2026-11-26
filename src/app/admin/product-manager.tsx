"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, UploadCloud, LoaderCircle } from "lucide-react";
import type { Service, Product } from "@/lib/types";

export default function ProductManager({services,products}:{services:Service[],products:Product[]}) {
 const [name,setName]=useState(""); const [description,setDescription]=useState(""); const [price,setPrice]=useState(""); const [selectedServices,setSelectedServices]=useState<string[]>([]); const [image,setImage]=useState(""); const [alt,setAlt]=useState(""); const [featured,setFeatured]=useState(false); const [uploading,setUploading]=useState(false); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 const router=useRouter();
 async function upload(file?:File){if(!file)return; if(!file.type.startsWith("image/")){setError("Please choose an image file.");return;}if(file.size>10*1024*1024){setError("Image must be 10 MB or smaller.");return;}setUploading(true);setError("");try{
   const sigRes=await fetch("/api/cloudinary/sign",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({folder:"flexwave"})});
   const sig=await sigRes.json();if(!sigRes.ok)throw new Error(sig.error||"Cloudinary is not configured.");
   const data=new FormData();data.append("file",file);data.append("api_key",sig.apiKey);data.append("timestamp",String(sig.timestamp));data.append("signature",sig.signature);data.append("folder",sig.folder);
   const cloudRes=await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,{method:"POST",body:data});const result=await cloudRes.json();if(!cloudRes.ok)throw new Error(result.error?.message||"Upload failed.");
   setImage(result.secure_url);setAlt(file.name.replace(/\.[^.]+$/,""));
 }catch(e){setError(e instanceof Error?e.message:"Upload failed.");}finally{setUploading(false);}}
 async function add(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,description,price,service_ids:selectedServices,image_url:image,image_alt:alt,featured})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not save item.");setName("");setDescription("");setPrice("");setSelectedServices([]);setImage("");setAlt("");setFeatured(false);router.refresh();}catch(e){setError(e instanceof Error?e.message:"Could not save.");}finally{setBusy(false);}}
 async function remove(id:string){if(!confirm("Delete this item?"))return;const r=await fetch(`/api/products/${id}`,{method:"DELETE"});if(!r.ok){alert("Could not delete item");return;}router.refresh();}
 return <><form onSubmit={add}>
  <div className="form-grid"><div className="field"><label>ITEM NAME</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Product or gallery title" required/></div><div className="field"><label>ASSIGN TO SERVICES</label><div className="service-checkboxes">{services.map(s=><label key={s.id} className="service-checkbox"><input type="checkbox" checked={selectedServices.includes(s.id)} onChange={e=>setSelectedServices(old=>e.target.checked?[...old,s.id]:old.filter(id=>id!==s.id))}/>{s.name}</label>)}</div>{services.length===0&&<p className="hint">Add services above before uploading project work.</p>}</div></div>
  <div className="form-grid"><div className="field"><label>DESCRIPTION</label><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Short description"/></div><div className="field"><label>PRICE / LABEL (OPTIONAL)</label><input value={price} onChange={e=>setPrice(e.target.value)} placeholder="e.g. ₹2,499 or New"/></div></div>
  <div className="form-grid"><div className="field"><label>IMAGE UPLOAD (MAX 10 MB)</label><label className="admin-button secondary" style={{justifyContent:"center",minHeight:44}}><UploadCloud size={15}/>{uploading?"Uploading to CDN…":"Choose image"}<input type="file" accept="image/*" hidden onChange={e=>upload(e.target.files?.[0])}/></label>{image&&<div style={{display:"flex",gap:12,alignItems:"center"}}><Image src={image} alt="Uploaded preview" width={65} height={75} style={{objectFit:"cover",borderRadius:6}}/><span className="hint">Image uploaded to Cloudinary CDN</span></div>}</div><div className="field"><label>IMAGE ALT TEXT</label><input value={alt} onChange={e=>setAlt(e.target.value)} placeholder="Describe the image"/></div></div>
  <label className="hint" style={{display:"flex",gap:8,alignItems:"center",margin:"8px 0 18px"}}><input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)}/> Show in featured collection</label>
  {error&&<p className="error">{error}</p>}<button className="admin-button" disabled={busy||uploading}><Plus size={15}/>{busy?"Saving…":"Add to storefront"}</button>
 </form>
 <div className="table-wrap" style={{marginTop:25}}><table className="admin-table"><thead><tr><th>Image</th><th>Name</th><th>Services</th><th>Featured</th><th/></tr></thead><tbody>{products.map(p=><tr key={p.id}><td>{p.image_url?<Image className="thumb" src={p.image_url} alt={p.image_alt||p.name} width={46} height={54}/>:<div className="thumb"/>}</td><td>{p.name}</td><td>{(p.service_ids||[]).map(id=>services.find(s=>s.id===id)?.name).filter(Boolean).join(", ")||"—"}</td><td>{p.featured?"Yes":"No"}</td><td><button className="admin-button danger" onClick={()=>remove(p.id)}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>
 </>;
}
