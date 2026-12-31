// src/components/ui/Card.jsx
import React from "react";

export default function Card({ title, children, className = "" }) {
  return (
    <div className={"bg-white rounded-lg shadow p-5 " + className}>
      {title && <h3 className="text-lg font-semibold mb-3 text-slate-700">{title}</h3>}
      {children}
    </div>
  );
}
