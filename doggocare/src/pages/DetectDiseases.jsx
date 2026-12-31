import { useEffect, useState } from "react";
import SymptomChecker from "../components/Model/SymptomChecker";

// MUST match the order used in onnxDiseaseService
const DISEASE_LABELS = [
  "Rabies",
  "Parvovirus",
  "Tick Fever",
  "Gastroenteritis",
  "Skin Infection",
  "Ear Infection",
  "Anxiety / Stress",
  "Injury / Pain"
];

export default function DetectDiseases({ reportMode = false, onComplete }) {
  const [rawResults, setRawResults] = useState([]);

  // 🔑 NORMALIZE RESULTS HERE
  const normalizedResults = Array.isArray(rawResults)
    ? rawResults.map((value, index) => {
        // already normalized object
        if (typeof value === "object") return value;

        // raw probability array
        return {
          disease: DISEASE_LABELS[index] || `Class ${index}`,
          probability: value
        };
      })
    : [];

  /* 🔥 REPORT MODE HANDOFF */
  useEffect(() => {
    if (reportMode && typeof onComplete === "function" && normalizedResults.length > 0) {
      onComplete(normalizedResults);
    }
  }, [normalizedResults, reportMode, onComplete]);

  return (
    <div
      style={{
        padding: 32,
        maxWidth: 1024,
        margin: "0 auto",
        fontFamily: "Inter, system-ui"
      }}
    >
      <h1 style={{ fontSize: 34, fontWeight: 700, marginBottom: 12 }}>
        Disease Detection
      </h1>

      <p style={{ color: "#555", marginBottom: 20 }}>
        Select symptoms you've observed in your dog and press{" "}
        <strong>Check Possible Disease</strong> to run a quick analysis.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20 }}>
        {/* 🔽 IMPORTANT: setRawResults */}
        <SymptomChecker onResult={setRawResults} />

        {normalizedResults.length > 0 && (
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 18,
              boxShadow: "0 10px 30px rgba(0,0,0,.06)"
            }}
          >
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Possible Conditions
            </h3>

            <div style={{ marginTop: 12 }}>
              {normalizedResults
                .slice()
                .sort((a, b) => b.probability - a.probability)
                .map((r) => (
                  <div
                    key={r.disease}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "8px 0",
                      borderBottom: "1px solid #f0f0f0"
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{r.disease}</div>
                    <div style={{ color: "#666" }}>
                      {(r.probability * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
            </div>

            <p style={{ fontSize: 13, color: "#666", marginTop: 12 }}>
              ⚠️ This is an AI-assisted risk analysis, not a medical diagnosis.
              Please consult a veterinarian.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
