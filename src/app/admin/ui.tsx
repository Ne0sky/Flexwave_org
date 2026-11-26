"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
export default function AdminActions({mode,redirectTo="/login"}:{mode:"logout";redirectTo?:string}) {
  const router=useRouter();
  return <button className="admin-button secondary" onClick={async()=>{await fetch("/api/auth/logout",{method:"POST"});router.replace(redirectTo);router.refresh();}}><LogOut size={15}/>Sign out</button>;
}
