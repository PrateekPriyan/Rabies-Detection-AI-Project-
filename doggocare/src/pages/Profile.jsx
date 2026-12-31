// src/pages/Profile.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../services/authListener";
import { auth, db } from "../firebase/initFirebase";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function Profile(){
  const runtimeUser = useAuth();
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");
  const [age,setAge] = useState("");
  const [address,setAddress] = useState("");
  const [busy,setBusy] = useState(false);
  const email = runtimeUser?.email || "";
  const uid = runtimeUser?.uid || runtimeUser?.email || null;

  useEffect(()=>{
    // try load saved profile from localStorage when firestore not available
    try {
      if (uid) {
        const raw = localStorage.getItem(`doggocare_profile_${uid}`);
        if (raw) {
          const p = JSON.parse(raw);
          setName(p.name || ""); setPhone(p.phone || ""); setAge(p.age || ""); setAddress(p.address || "");
        } else {
          if (runtimeUser?.displayName) setName(runtimeUser.displayName);
        }
      }
    } catch(e){}
  },[uid, runtimeUser]);

  async function save(){
    setBusy(true);
    try {
      if (auth && auth.currentUser) {
        try { await updateProfile(auth.currentUser, { displayName: name }); } catch(e) { /* ignore */ }
      }

      if (db && uid) {
        try {
          await setDoc(doc(db, "users", uid), { name, phone, age, address }, { merge: true });
        } catch(e) {
          localStorage.setItem(`doggocare_profile_${uid}`, JSON.stringify({ name, phone, age, address }));
        }
      } else if (uid) {
        localStorage.setItem(`doggocare_profile_${uid}`, JSON.stringify({ name, phone, age, address }));
      } else {
        localStorage.setItem(`doggocare_profile_local`, JSON.stringify({ name, phone, age, address }));
      }

      alert("Saved");
    } catch(e){
      alert("Failed: " + (e?.message || e));
    } finally{ setBusy(false); }
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 style={{fontSize:20,fontWeight:700}}>Profile</h1>
      <div className="glass" style={{display:"flex",gap:16,alignItems:"center"}}>
        <img src={runtimeUser?.photoURL || "/assets/icons/user_avatar.png"} alt="avatar" style={{width:86,height:86,borderRadius:12}} />
        <div>
          <div style={{fontWeight:700}}>{email}</div>
          <div style={{color:"var(--muted)",fontSize:13}}>{uid}</div>
        </div>
      </div>

      <div style={{marginTop:16}} className="glass">
        <label>Full name</label>
        <input className="input" value={name} onChange={e=>setName(e.target.value)} />

        <label>Phone number</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} />

        <label>Age</label>
        <input className="input" value={age} onChange={e=>setAge(e.target.value)} />

        <label>Address</label>
        <input className="input" value={address} onChange={e=>setAddress(e.target.value)} />

        <div style={{marginTop:12}}>
          <button className="btn-primary" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
        </div>
      </div>
    </div>
  );
}
