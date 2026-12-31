// src/components/Chat/VetChat.jsx
import React, { useState } from "react";

export default function VetChat(){
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([]);

  async function send(){
    if(!msg) return;
    setChat(c => [...c, { from:"user", text: msg }]);
    setMsg("");
    // call your backend proxy that calls OpenAI (do NOT call OpenAI directly from client)
    try {
      const res = await fetch("/.netlify/functions/openai-proxy", { method:"POST", body: JSON.stringify({ prompt: msg }) });
      const data = await res.json();
      setChat(c => [...c, { from:"bot", text: data.text }]);
    } catch(e){
      setChat(c => [...c, { from:"bot", text: "Chat error (see console)." }]);
      console.error(e);
    }
  }

  return (
    <div style={{border:"1px solid #eee", padding:12}}>
      <div style={{height:200, overflow:"auto"}}>
        {chat.map((m,i)=> <div key={i} style={{textAlign: m.from==="user" ? "right":"left"}}><b>{m.from}</b>: {m.text}</div>)}
      </div>
      <div style={{display:"flex", gap:8, marginTop:8}}>
        <input value={msg} onChange={e=>setMsg(e.target.value)} style={{flex:1}} />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </div>
  );
}
