// src/pages/Signup.jsx
import React, { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "../firebase/initFirebase";
import { useNavigate } from "react-router-dom";

export default function Signup(){
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [busy,setBusy]=useState(false);
  const nav = useNavigate();

  React.useEffect(()=>{ document.documentElement.classList.add("locked"); return ()=>document.documentElement.classList.remove("locked"); },[]);

  async function submit(e){
    e.preventDefault();
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: name });
      await setDoc(doc(db, "users", cred.user.uid), { name, email, createdAt: new Date().toISOString() });
      nav("/dashboard");
    } catch (err) {
      alert("Signup failed: " + (err.message || err.code));
    } finally { setBusy(false); }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass" style={{background:"linear-gradient(135deg, rgba(255, 240, 235, 0.95), rgba(255, 230, 220, 0.93))",maxWidth:"400px"}}>
        <div style={{textAlign:"center",marginBottom:12}}>
          <img src="/assets/icons/dog_sleep.png" alt="dog" style={{width:96}}/>
          <h2 style={{marginTop:10}}>Create account</h2>
        </div>

        <form onSubmit={submit}>
          <input className="input" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} required />
          <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
          <input className="input" type="password" placeholder="Password" value={pass} onChange={e=>setPass(e.target.value)} required />
          <button className="btn-primary" style={{width:"100%"}} disabled={busy}>{busy ? "Creating..." : "Sign up"}</button>
        </form>

        <div style={{marginTop:12,textAlign:"center"}}>
          <small style={{color:"var(--muted)"}}>Already have an account? <a href="/login" style={{color:"var(--nav-brown)"}}>Login</a></small>
        </div>
      </div>
    </div>
  );
}
