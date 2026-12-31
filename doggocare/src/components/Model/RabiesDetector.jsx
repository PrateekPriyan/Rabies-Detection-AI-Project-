import React, { useState } from "react";
import { runRabiesRiskModel } from "../../ml/onnxRabiesService";

export default function RabiesDetector({ reportMode = false, onComplete }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const res = await runRabiesRiskModel(file);
      setResult(res);

      /* 🔥 REPORT MODE HANDOFF */
      if (reportMode && typeof onComplete === "function") {
        onComplete({
          risk: res.final,          // Low / Moderate / High
          probability: res.probability
        });
      }
    } catch (err) {
      console.error(err);
      alert("Rabies risk analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      {/* Title */}
      <h2
        style={{
          fontSize: 36,
          fontWeight: 700,
          marginBottom: 24,
          color: "var(--nav-brown)",
        }}
      >
        Rabies Risk Detection
      </h2>

      {/* Card */}
      <div className="glass p-6 rounded-xl">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 24,
            alignItems: "center",
          }}
        >
          {/* Left: Upload + Result */}
          <div>
            <label style={{ fontWeight: 600, display: "block", marginBottom: 6 }}>
              Upload or capture
            </label>

            <input type="file" accept="image/*" onChange={handleFile} />

            {fileName && (
              <p style={{ marginTop: 6, fontSize: 14, opacity: 0.8 }}>
                {fileName}
              </p>
            )}

            {loading && (
              <p style={{ marginTop: 12, fontWeight: 600 }}>
                Analyzing image…
              </p>
            )}

            {result && !loading && (
              <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: 16 }}>
                  <b>Risk Level:</b>{" "}
                  <span style={{ fontWeight: 600 }}>
                    {result.final}
                  </span>
                </p>

                <p style={{ fontSize: 16 }}>
                  <b>Probability:</b>{" "}
                  {(result.probability * 100).toFixed(2)}%
                </p>
              </div>
            )}
          </div>

          {/* Right: Image Preview */}
          <div
            style={{
              width: "100%",
              height: 220,
              borderRadius: 12,
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {preview ? (
              <img
                src={preview}
                alt="Uploaded preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <span style={{ opacity: 0.5 }}>
                Image preview
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
