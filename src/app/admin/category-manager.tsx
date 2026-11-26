"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type { Service } from "@/lib/types";
export default function ServiceManager({ services }: { services: Service[] }) {
 const [name,setName]=useState(""); const [description,setDescription]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const router=useRouter();
 async function add(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/services",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,description})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not add service");setName("");setDescription("");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Error");}finally{setBusy(false);}}
 async function remove(id:string){if(!confirm("Delete this service? Linked gallery work will remain but become unassigned."))return;const r=await fetch(`/api/services/${id}`,{method:"DELETE"});if(!r.ok){alert("Could not delete service");return;}router.refresh();}
 return <><form onSubmit={add}><div className="form-grid"><div className="field"><label>NEW SERVICE NAME</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. LED Signage & 3D Lettering" required/></div><div className="field"><label>DESCRIPTION (OPTIONAL)</label><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="A short introduction"/></div></div>{error&&<p className="error">{error}</p>}<button className="admin-button" disabled={busy}><Plus size={15}/>{busy?"Adding…":"Add service"}</button></form>
 <div className="table-wrap" style={{marginTop:20}}><table className="admin-table"><thead><tr><th>Service</th><th>URL slug</th><th>Description</th><th/></tr></thead><tbody>{services.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.slug}</td><td>{s.description}</td><td><button className="admin-button danger" onClick={()=>remove(s.id)}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div></>;
}
