// src/components/ui/Avatar.jsx
import React from "react";

export default function Avatar({ src, size = 10 }){
  const s = size * 4; // tailwind-ish
  return <img src={src || "https://cdn-icons-png.flaticon.com/512/194/194279.png"} alt="avatar" className="rounded-full" style={{width: s, height: s, objectFit: "cover", border: "2px solid rgba(255,255,255,0.6)"}} />;
}
