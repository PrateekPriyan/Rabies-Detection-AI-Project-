// src/pages/Login.jsx
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/initFirebase";
import { useNavigate, Link } from "react-router-dom";

export default function Login(){
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const nav = useNavigate();

  React.useEffect(()=>{ document.documentElement.classList.add("locked"); return ()=>document.documentElement.classList.remove("locked"); },[]);

  async function submit(e){
    e.preventDefault();
    setBusy(true);
    try {
      // Dev fallback: if VITE_DEV_AUTH is set, mock a successful login for local testing
      if (import.meta.env.VITE_DEV_AUTH === 'true') {
        window.__DOGGO_USER__ = { uid: 'dev-user', email };
        nav("/dashboard");
        setBusy(false);
        return;
      }

      await signInWithEmailAndPassword(auth, email, password);
      // ensure global auth snapshot is available for ProtectedRoute and other components
      try { window.__DOGGO_USER__ = auth.currentUser || null; } catch(e) { /* ignore */ }
      nav("/dashboard");
    } catch (err) {
      // If Firebase config is invalid, give a helpful message
      const msg = err?.message || err?.code || String(err);
      if (msg.toLowerCase().includes('api key') || msg.toLowerCase().includes('api-key-not-valid')) {
        alert("Login failed: Firebase API key invalid or missing. Set VITE_FIREBASE_API_KEY in .env, or set VITE_DEV_AUTH=true for local testing.");
      } else {
        alert("Login failed: " + msg);
      }
    } finally { setBusy(false); }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass" style={{background:"linear-gradient(135deg, rgba(255, 240, 235, 0.95), rgba(255, 230, 220, 0.93))",maxWidth:"400px"}}>
        <div style={{textAlign:"center",marginBottom:12}}>
          <img src="/assets/icons/dog_login.png" alt="dog" style={{width:96}}/>
          <h2 style={{marginTop:10}}>Welcome back</h2>
        </div>

        <form onSubmit={submit}>
          <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
          <input className="input" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
          <button className="btn-primary" style={{width:"100%"}} disabled={busy}>{busy ? "Signing in..." : "Login"}</button>
        </form>

        <div style={{marginTop:12,display:"flex",justifyContent:"space-between"}}>
          <Link to="/forgot" style={{color:"var(--muted)"}}>Forgot password?</Link>
          <Link to="/signup" style={{color:"var(--nav-brown)"}}>Create account</Link>
        </div>
      </div>
    </div>
  );
}
