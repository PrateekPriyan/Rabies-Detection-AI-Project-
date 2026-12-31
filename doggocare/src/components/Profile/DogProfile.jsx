// src/components/Profile/DogProfile.jsx
import React, { useState, useEffect } from "react";
import { getFirestore, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../../firebase/initFirebase";

const db = getFirestore(app);

export default function DogProfile(){
  const auth = getAuth();
  const uid = auth.currentUser?.uid;
  const [profile, setProfile] = useState({ dogs:[] });
  const [form, setForm] = useState({ name:"", breed:"", dob:"", lastVaccineDate:"" });

  useEffect(()=>{
    if(!uid) return;
    (async ()=>{
      const dref = doc(db, "profiles", uid);
      const snap = await getDoc(dref);
      if(snap.exists()) setProfile(snap.data());
    })();
  }, [uid]);

  async function addDog(e){
    e.preventDefault();
    const newDog = { id: Date.now().toString(), ...form };
    const newProfile = { dogs: [...(profile.dogs||[]), newDog] };
    await setDoc(doc(db,"profiles", uid), newProfile, { merge: true });
    setProfile(newProfile);
    setForm({ name:"", breed:"", dob:"", lastVaccineDate:"" });
  }

  return (
    <div>
      <h3>Dog Profile</h3>
      <form onSubmit={addDog}>
        <input value={form.name} placeholder="Name" onChange={(e)=>setForm({...form,name:e.target.value})} required/>
        <input value={form.breed} placeholder="Breed" onChange={(e)=>setForm({...form,breed:e.target.value})}/>
        <input type="date" value={form.dob} onChange={(e)=>setForm({...form,dob:e.target.value})}/>
        <input type="date" value={form.lastVaccineDate} onChange={(e)=>setForm({...form,lastVaccineDate:e.target.value})}/>
        <button className="btn">Add Dog</button>
      </form>

      <div>
        <h4>Your dogs</h4>
        {(profile.dogs||[]).map(d=>(
          <div key={d.id} style={{border:"1px solid #eee", padding:8, margin:6}}>
            <strong>{d.name}</strong> — {d.breed} <br/>
            DOB: {d.dob} | Last vaccine: {d.lastVaccineDate}
          </div>
        ))}
      </div>
    </div>
  );
}
