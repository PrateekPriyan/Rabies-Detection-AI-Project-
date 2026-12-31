// src/components/Profile/VaccinationReminders.jsx
import React, { useState, useEffect } from "react";
import { getFirestore, collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../../firebase/initFirebase";
const db = getFirestore(app);

export default function VaccinationReminders(){
  const auth = getAuth();
  const uid = auth.currentUser?.uid;
  const [date, setDate] = useState("");
  const [msg, setMsg] = useState("");
  const [reminders, setReminders] = useState([]);

  async function addReminder(e){
    e.preventDefault();
    if(!uid) return alert("Login first");
    const docRef = await addDoc(collection(db, "reminders"), { uid, reminderDate: date, message: msg, done:false });
    alert("Saved reminder");
    setDate(""); setMsg("");
    load();
  }

  async function load(){
    if(!uid) return;
    const q = query(collection(db,"reminders"), where("uid","==",uid));
    const snap = await getDocs(q);
    setReminders(snap.docs.map(d=>({ id:d.id, ...d.data() })));
  }

  useEffect(()=>{ load(); }, [uid]);

  return (
    <div>
      <h3>Vaccination Reminders</h3>
      <form onSubmit={addReminder}>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} required/>
        <input placeholder="Message (e.g. Rabies booster)" value={msg} onChange={e=>setMsg(e.target.value)} required/>
        <button className="btn">Add</button>
      </form>
      <div>
        {reminders.map(r => <div key={r.id}>{r.reminderDate} — {r.message}</div>)}
      </div>
    </div>
  );
}
