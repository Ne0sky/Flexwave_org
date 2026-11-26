import Link from "next/link";
import LoginForm from "./login-form";
export default function LoginPage(){return <main className="login-wrap"><section className="login-card"><Link className="wordmark" href="/">FLEXWAVE<span>®</span></Link><h1>Welcome back.</h1><p>Sign in to manage the website and employee accounts.</p><LoginForm/><p className="hint" style={{marginTop:24}}>Private area · Admin access only</p><p className="hint"><Link href="/employee-login">Employee login</Link></p></section></main>}
