// src/pages/RabiesPage.jsx
import React from "react";
import RabiesDetector from "../components/Model/RabiesDetector";

export default function RabiesPage({ reportMode = false, onComplete }) {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1
        style={{
          fontSize: 36,
          fontWeight: 700,
          marginBottom: 24,
          color: "var(--nav-brown)"
        }}
      >
        Rabies Risk Detection
      </h1>

      <div className="glass">
        <RabiesDetector
          reportMode={reportMode}
          onComplete={onComplete}
        />
      </div>
    </div>
  );
}
