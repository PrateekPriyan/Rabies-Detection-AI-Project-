// src/components/Model/VetFinder.jsx
import React from "react";

export default function VetFinder(){
  // simple fallback: open Google Maps search
  function openMaps() {
    const q = encodeURIComponent("veterinary clinic near me");
    window.open(`https://www.google.com/maps/search/${q}`, "_blank");
  }
  return (
    <div style={{padding:12, borderRadius:8, background:"#fff"}}>
      <h3>Find nearby vets</h3>
      <p>For emergencies, use the map to locate nearby veterinary clinics.</p>
      <button className="btn-primary" onClick={openMaps}>Open Nearby Vets</button>
      <div style={{marginTop:10}}>
        <small>If you want an embedded map, I can add the Google Maps widget (requires API key).</small>
      </div>
    </div>
  );
}
