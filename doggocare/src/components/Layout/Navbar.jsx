// src/components/Layout/Navbar.jsx
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth } from "../../firebase/initFirebase";

export default function Navbar(){
  const user = window.__DOGGO_USER__ || null;
  const nav = useNavigate();
  const location = useLocation();
  const isAuthPage = ['/', '/login', '/signup', '/forgot'].includes(location.pathname);

  async function handleLogout(){
    try { (await import("firebase/auth")).signOut(auth); } catch(e){ console.error(e); }
    nav("/login");
  }

  return (
    <header className="app-navbar" style={{background:"linear-gradient(90deg, rgba(143, 90, 53, 0.08), rgba(143, 90, 53, 0.06))", borderBottom:"2px solid rgba(143, 90, 53, 0.2)"}}>
      <div
        role="button"
        onClick={() => nav('/dashboard')}
        style={{display:"flex",alignItems:"center",gap:12,cursor:'pointer'}}
        title="Go to dashboard"
      >
        <img src="/assets/icons/logo.png" alt="logo" style={{width:44,height:44}} />
        <div style={{fontWeight:700,fontSize:18,color:"var(--nav-brown)"}}>DoggoCare</div>
      </div>

      <div style={{display:"flex",alignItems:"center",gap:12}}>
        {isAuthPage ? (
          <>
            <button onClick={()=>nav("/login")} style={{padding:"8px 12px",borderRadius:10,border:"2px solid rgba(143, 90, 53, 0.25)",background:"rgba(255,255,255,0.7)",color:"var(--nav-brown)", fontWeight:500}}>Login</button>
            <button onClick={()=>nav("/signup")} className="btn-primary">Sign up</button>
          </>
        ) : user ? (
          <>
            <img src={user.photoURL || "/assets/icons/user_avatar.png"} alt="avatar" style={{width:40,height:40,borderRadius:8}} />
            <button onClick={handleLogout} style={{padding:"8px 10px",borderRadius:10,background:"rgba(255,255,255,0.7)",color:"var(--nav-brown)",border:"2px solid rgba(143, 90, 53, 0.25)", fontWeight:500}}>Logout</button>
          </>
        ) : (
          <>
            <button onClick={()=>nav("/login")} style={{padding:"8px 12px",borderRadius:10,border:"2px solid rgba(143, 90, 53, 0.25)",background:"rgba(255,255,255,0.7)",color:"var(--nav-brown)", fontWeight:500}}>Login</button>
            <button onClick={()=>nav("/signup")} className="btn-primary">Sign up</button>
          </>
        )}
      </div>
    </header>
  );
}
