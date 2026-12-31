import { useState, useEffect } from "react";
import { tokenizeText } from "../../ml/tokenizer";
import { runDiseaseInference } from "../../ml/onnxDiseaseService";

const SYMPTOMS = [
  "vomiting",
  "diarrhea",
  "loss of appetite",
  "lethargy",
  "aggression",
  "drooling",
  "scratching",
  "hair loss",
  "limping",
  "head shaking",
  "ear discharge",
  "fever",
  "shivering",
  "whining",
  "hiding"
];

export default function SymptomChecker({ onResult, onScore }) {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (symptom) => {
    setSelected((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  };

  const analyze = async () => {
    if (selected.length === 0) {
      alert("Please select at least one symptom.");
      return;
    }

    setLoading(true);
    try {
      // 1️⃣ Convert checkbox → text
      const text = selected.join(" ");

      // 2️⃣ Tokenize
      const { inputIds, attentionMask } = await tokenizeText(text);

      // 3️⃣ Run ONNX inference (pass symptoms list for heuristic fallback)
      const results = await runDiseaseInference(inputIds, attentionMask, selected);

      // 🔍 DEBUG: confirm results flow
      console.log("Disease inference results:", results);

      // 4️⃣ Send results to parent page
      if (typeof onResult === 'function') onResult(Array.isArray(results) ? results : []);
      // also provide a lightweight symptom score callback for other pages (e.g., rabies)
      if (typeof onScore === 'function') {
        const score = Math.min(1, selected.length / SYMPTOMS.length);
        try { onScore(score); } catch(e) { /* ignore */ }
      }
    } catch (err) {
      console.error("Symptom analysis failed", err);
      if (typeof onResult === 'function') onResult([]);
    } finally {
      setLoading(false);
    }
  };

  // whenever selection changes, call onScore for immediate feedback
  useEffect(()=>{
    if (typeof onScore === 'function') {
      const score = selected.length ? Math.min(1, selected.length / SYMPTOMS.length) : 0;
      try { onScore(score); } catch(e) { /* ignore */ }
    }
  }, [selected, onScore]);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 12,
        padding: 20,
        boxShadow: "0 10px 30px rgba(0,0,0,.06)",
        fontFamily: "Inter, system-ui"
      }}
    >
      <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
        Select observed symptoms
      </h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 14
        }}
      >
        {SYMPTOMS.map((symptom) => (
          <label
            key={symptom}
            style={{ display: "flex", alignItems: "center", gap: 8, color: "#333" }}
          >
            <input
              type="checkbox"
              onChange={() => toggleSymptom(symptom)}
            />
            <span style={{ fontSize: 14 }}>{symptom}</span>
          </label>
        ))}
      </div>

      <div style={{ marginTop: 18, textAlign: "center" }}>
        <button
          onClick={analyze}
          disabled={loading}
          style={{
            background: "#7a3e1f",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: 8,
            fontWeight: 700,
            cursor: loading ? "default" : "pointer"
          }}
        >
          {loading ? "Checking…" : "Check Possible Disease"}
        </button>
      </div>
    </div>
  );
}
