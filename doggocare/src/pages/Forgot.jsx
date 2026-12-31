// src/pages/Forgot.jsx
import React, { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/initFirebase";
import { useNavigate } from "react-router-dom";

export default function Forgot(){
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const nav = useNavigate();
  const [message,setMessage]=useState(null);
  const [error,setError]=useState(null);
  React.useEffect(()=>{ document.documentElement.classList.add("locked"); return ()=>document.documentElement.classList.remove("locked"); },[]);

  function validEmail(e){
    return /^\S+@\S+\.\S+$/.test(e);
  }

  async function submit(e){
    e.preventDefault();
    setMessage(null);
    setError(null);
    const addr = (email || "").trim();
    if (!addr || !validEmail(addr)){
      setError("Please enter a valid email address.");
      return;
    }

    setBusy(true);
    try {
      // include a continue URL so users return to the app after resetting
      const actionCodeSettings = {
        url: window.location.origin + '/login',
        handleCodeInApp: false
      };

      await sendPasswordResetEmail(auth, addr, actionCodeSettings);
      console.log('Forgot: reset email sent to', addr);
      setMessage('Reset link sent — check your inbox (and spam).');
      // navigate after short delay so user sees the message
      setTimeout(()=>nav('/login'), 1200);
    } catch(err){
      console.error('Forgot: sendPasswordResetEmail error', err);
      const code = err.code || '';
      if (code.includes('user-not-found')) setError('No account found for that email.');
      else if (code.includes('invalid-email')) setError('Invalid email address.');
      else if (code.includes('too-many-requests')) setError('Too many requests. Try again later.');
      else setError(err.message || 'Failed to send reset link.');
    }
    finally{ setBusy(false); }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass" style={{textAlign:"center", background:"linear-gradient(135deg, rgba(255, 240, 235, 0.95), rgba(255, 230, 220, 0.93))", maxWidth:"400px"}}>
        <img src="/assets/icons/dog_mail.png" alt="mail" style={{width:96}}/>
        <h2 style={{marginTop:10}}>Forgot password?</h2>
           <form onSubmit={submit} style={{marginTop:12}}>
             <input className="input" placeholder="Your registered email" value={email} onChange={e=>setEmail(e.target.value)} required />
             <button className="btn-primary" style={{width:"100%"}} disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
           </form>
           {message && <div style={{marginTop:12,color:'#155724',background:'#d4edda',padding:10,borderRadius:8}}>{message}</div>}
           {error && <div style={{marginTop:12,color:'#721c24',background:'#f8d7da',padding:10,borderRadius:8}}>{error}</div>}
           <div style={{marginTop:10}}><a href="/login" style={{color:"var(--muted)"}}>Back to login</a></div>
      </div>
    </div>
  );
}
