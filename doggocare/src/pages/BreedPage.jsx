// src/pages/BreedPage.jsx
import React from "react";
import BreedDetector from "../components/Model/BreedDetector";

export default function BreedPage({ reportMode = false, onComplete }) {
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
        Breed Detection
      </h1>

      <div className="glass">
        <BreedDetector
          reportMode={reportMode}
          onComplete={onComplete}
        />
      </div>
    </div>
  );
}
