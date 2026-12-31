// src/components/Model/BreedDetector.jsx
import React, { useState } from "react";
import { runBreedModel } from "../../ml/onnxBreedService";
import { saveInferenceResult } from "../../services/inferenceLogger";

export default function BreedDetector({ reportMode = false, onComplete }) {
  const user = window.__DOGGO_USER__ || null;

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [breed, setBreed] = useState(null);
  const [conf, setConf] = useState(null);
  const [loading, setLoading] = useState(false);
  const [invalidImage, setInvalidImage] = useState(false); // ✅ NEW

  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;

    setFile(f);
    const imgUrl = URL.createObjectURL(f);
    setPreview(imgUrl);

    setBreed(null);
    setConf(null);
    setInvalidImage(false); // reset
  }

  async function runModel() {
    if (!file) return alert("Please upload an image first.");

    setLoading(true);
    setInvalidImage(false);

    try {
      const logits = await runBreedModel(file);

      // ❌ INVALID IMAGE (non-dog)
      if (!logits) {
        setInvalidImage(true);
        setBreed(null);
        setConf(null);
        return;
      }

      // ---------- NORMAL BREED FLOW ----------
      const exps = Array.from(logits).map(x => Math.exp(x));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map(x => x / sum);
      const idx = probs.indexOf(Math.max(...probs));
      const confidence = probs[idx];

      let cfg = { id2label: {} };
      try {
        const resp = await fetch("/models/config.json");
        if (resp.ok) cfg = await resp.json();
      } catch (e) {
        console.warn("Failed to load config.json", e);
      }

      const raw = cfg.id2label?.[idx] || "unknown";
      const pretty = raw.replace(/_/g, " ");
      const breedName = pretty.charAt(0).toUpperCase() + pretty.slice(1);

      setBreed(breedName);
      setConf(confidence);

      /* 🔥 REPORT MODE HANDOFF */
      if (reportMode && typeof onComplete === "function") {
        onComplete({
          breedName,
          confidence,
          image: preview
        });
      }

      /* optional background save */
      (async () => {
        try {
          await saveInferenceResult({
            file,
            type: "breed",
            breedLabel: breedName,
            breedConfidence: confidence,
            preds: Array.from(probs)
          });
        } catch (e) {
          console.warn("Background save failed", e);
        }
      })();

    } catch (err) {
      console.error(err);
      alert("Inference error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div>
          <label className="block text-sm">Upload or capture</label>
          <input type="file" accept="image/*" onChange={handleFile} capture="environment" />

          <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={runModel} disabled={loading}>
              {loading ? "Checking..." : "Check Breed!"}
            </button>

            <button
              className="btn-primary"
              style={{ background: "#fff", color: "var(--nav-brown)" }}
              onClick={() => {
                setFile(null);
                setPreview(null);
                setBreed(null);
                setConf(null);
                setInvalidImage(false);
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div>
          {preview ? (
            <img src={preview} className="preview" alt="preview" />
          ) : (
            <div
              style={{
                width: 220,
                height: 160,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#fff",
                borderRadius: 10
              }}
            >
              <img src="/assets/icons/upload_placeholder.png" alt="up" style={{ width: 80 }} />
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        {invalidImage ? (
          <p style={{ color: "red", fontWeight: 500 }}>
            Invalid image. Please insert a valid image of a dog.
          </p>
        ) : breed ? (
          <div className="result-box">
            <img src="/assets/icons/paw.png" alt="paw" style={{ width: 44, height: 44 }} />
            <div>
              <div style={{ fontWeight: 700 }}>{breed}</div>
              {conf !== null && (
                <div style={{ color: "#666" }}>
                  Confidence: {(conf * 100).toFixed(1)}%
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ color: "var(--muted)" }}>
            Result will appear here after checking.
          </div>
        )}
      </div>
    </div>
  );
}
