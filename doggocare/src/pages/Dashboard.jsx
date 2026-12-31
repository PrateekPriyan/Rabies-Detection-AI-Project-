// src/pages/Dashboard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard(){
  const nav = useNavigate();
  return (
    <div style={{maxWidth:"1000px",margin:"0 auto",padding:"32px 24px"}}>
      <h1 style={{fontSize:28,fontWeight:700,marginBottom:32,textAlign:"center"}}>DoggoCare Dashboard</h1>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(380px,1fr))",gap:32}}>
        <div className="card-large" onClick={()=>nav("/breed")}>
          <img src="/assets/icons/breed_card.png" alt="breed" className="preview"/>
          <div style={{textAlign:"center",width:"100%"}}>
            <h3 style={{margin:"0 0 8px 0",fontSize:18,fontWeight:700}}>Breed Detection</h3>
            <p style={{marginTop:8,color:"var(--muted)",fontSize:14}}>Identify your dog's breed quickly and privately on device.</p>
          </div>
        </div>

        <div className="card-large" onClick={()=>nav("/rabies")}>
          <img src="/assets/icons/rabies_card.png" alt="rabies" className="preview"/>
          <div style={{textAlign:"center",width:"100%"}}>
            <h3 style={{margin:"0 0 8px 0",fontSize:18,fontWeight:700}}>Rabies Risk Checker</h3>
            <p style={{marginTop:8,color:"var(--muted)",fontSize:14}}>Preliminary checks using image + symptom hints (for guidance only).</p>
          </div>
        </div>

        <div className="card-large" onClick={()=>nav("/detect-diseases") }>
          <img src="/assets/icons/diseasedetection_card.jpg" alt="detect" className="preview"/>
          <div style={{textAlign:"center",width:"100%"}}>
            <h3 style={{margin:"0 0 8px 0",fontSize:18,fontWeight:700}}>Detect Possible Diseases</h3>
            <p style={{marginTop:8,color:"var(--muted)",fontSize:14}}>Run a quick scan to flag possible conditions and recommended actions.</p>
          </div>
        </div>

        <div className="card-large" onClick={()=>nav("/health-report") }>
          <img src="/assets/icons/report%20generation%20card.jpg" alt="report" className="preview"/>
          <div style={{textAlign:"center",width:"100%"}}>
            <h3 style={{margin:"0 0 8px 0",fontSize:18,fontWeight:700}}>Generate Health Report</h3>
            <p style={{marginTop:8,color:"var(--muted)",fontSize:14}}>Create a shareable health summary based on recent checks.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
