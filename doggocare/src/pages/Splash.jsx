// src/pages/Splash.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Splash(){
  React.useEffect(()=>{ document.documentElement.classList.add("locked"); return ()=>document.documentElement.classList.remove("locked"); },[]);
  return (
    <div className="auth-wrapper">
      <div className="auth-card glass" style={{textAlign:"center", background:"linear-gradient(135deg, rgba(255, 240, 235, 0.95), rgba(255, 230, 220, 0.93))", backdropFilter:"blur(12px)", borderRadius:"20px", padding:"40px 32px", boxShadow:"0 20px 60px rgba(143, 90, 53, 0.12)", border:"1px solid rgba(255,255,255,0.6)", maxWidth:"400px"}}>
        <img src="/assets/icons/dog_login.png" alt="puppy" style={{width:140,height:140, filter:"drop-shadow(0 8px 16px rgba(143, 90, 53, 0.15));"}}/>
        <h1 style={{marginTop:20, fontSize:32, fontWeight:700, color:"var(--nav-brown)"}}>DoggoCare</h1>
        <p style={{color:"var(--muted)", fontSize:16, marginTop:12}}>Breed detection & health checker for your pet.</p>
        <div style={{marginTop:24,display:"flex",gap:12,justifyContent:"center", flexWrap:"wrap"}}>
          <Link to="/signup" className="btn-primary" style={{padding:"12px 20px", fontSize:14, fontWeight:600}}>Get started</Link>
          <Link to="/login" style={{background:"rgba(255,255,255,0.7)", color:"var(--nav-brown)",padding:"12px 20px",borderRadius:10,border:"2px solid rgba(143, 90, 53, 0.3)", fontSize:14, fontWeight:600, backdropFilter:"blur(4px)"}}>I already have an account</Link>
        </div>
      </div>
    </div>
  );
}
