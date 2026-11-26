"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ArrowRight } from "lucide-react";
export default function LoginForm() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const res=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Unable to sign in.");if(data.role!=="admin"){await fetch("/api/auth/logout",{method:"POST"});throw new Error("This account does not have administrator access.");}router.replace("/admin");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}finally{setBusy(false);}}
 return <form onSubmit={submit}><div className="field"><label htmlFor="email">ADMIN EMAIL</label><input id="email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></div><div className="field"><label htmlFor="password">PASSWORD</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>{error&&<p className="error">{error}</p>}<button className="admin-button" style={{width:"100%",justifyContent:"center",padding:14}} disabled={busy}><LockKeyhole size={15}/>{busy?"Signing in…":"Sign in"}<ArrowRight size={15}/></button></form>;
}
