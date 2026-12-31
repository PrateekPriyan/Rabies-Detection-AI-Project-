import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

import BreedPage from "./BreedPage";
import RabiesPage from "./RabiesPage";
import DetectDiseases from "./DetectDiseases";

import "../styles/report.css";

export default function HealthReport() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  /* ---------- PET INFO ---------- */
  const [petName, setPetName] = useState("");
  const [petAge, setPetAge] = useState("");

  /* ---------- DETECTED DATA ---------- */
  const [breedData, setBreedData] = useState(null);
  const [rabiesData, setRabiesData] = useState(null);
  const [diseaseData, setDiseaseData] = useState([]);

  /* ---------- PDF ---------- */
const generatePDF = () => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();

  let y = 18;

  /* ---------- COLORS ---------- */
  const brown = [120, 60, 20];
  const lightBg = [255, 245, 235];
  const border = [220, 200, 180];

  /* ---------- PAGE BACKGROUND CARD ---------- */
  pdf.setFillColor(...lightBg);
  pdf.roundedRect(10, 10, pageWidth - 20, 277, 8, 8, "F");

  /* ---------- TITLE ---------- */
  pdf.setFontSize(18);
  pdf.setTextColor(...brown);
  pdf.text("Pet Health Report", pageWidth / 2, y, { align: "center" });
  y += 12;

  /* ---------- IMAGE ---------- */
  if (breedData?.image) {
    pdf.addImage(breedData.image, "JPEG", 55, y, 100, 60);
    y += 70;
  }

  /* ---------- BASIC INFO BOX ---------- */
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(...border);
  pdf.roundedRect(20, y, pageWidth - 40, 30, 6, 6, "FD");

  pdf.setFontSize(12);
  pdf.setTextColor(0, 0, 0);

  pdf.text(`Name: ${petName}`, 30, y + 10);
  pdf.text(`Age: ${petAge || "Not provided"}`, pageWidth / 2, y + 10);

  pdf.text(
    `Breed: ${breedData.breedName} (${(breedData.confidence * 100).toFixed(1)}%)`,
    30,
    y + 20
  );

  y += 40;

  /* ---------- RABIES RISK ---------- */
  pdf.setFontSize(13);
  pdf.setTextColor(...brown);
  pdf.text("Rabies Risk", 20, y);
  y += 6;

  pdf.setFontSize(12);
  pdf.setTextColor(0, 0, 0);
  pdf.text(
    `${rabiesData.risk} (${(rabiesData.probability * 100).toFixed(1)}%)`,
    30,
    y
  );
  y += 12;

  /* ---------- DISEASES BOX ---------- */
  pdf.setFontSize(13);
  pdf.setTextColor(...brown);
  pdf.text("Possible Diseases", 20, y);
  y += 6;

  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(20, y, pageWidth - 40, diseaseData.length * 7 + 10, 6, 6, "F");

  y += 8;
  pdf.setFontSize(11);
  pdf.setTextColor(0, 0, 0);

  diseaseData.forEach(d => {
    pdf.text(
      `• ${d.disease}: ${(d.probability * 100).toFixed(1)}%`,
      30,
      y
    );
    y += 6;
  });

  y += 8;

  /* ---------- RECOMMENDATION ---------- */
  pdf.setFillColor(255, 238, 220);
  pdf.roundedRect(20, y, pageWidth - 40, 20, 6, 6, "F");

  pdf.setFontSize(11);
  pdf.setTextColor(80, 40, 10);
  pdf.text(
    "Recommendation: It is advised to consult the nearest veterinarian for professional assessment.",
    25,
    y + 12,
    { maxWidth: pageWidth - 50 }
  );

  /* ---------- SAVE ---------- */
  pdf.save(`${petName}_Health_Report.pdf`);
};

  return (
    <div className="report-wrapper">
      <div className="report-card">

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <h2 className="page-title">Pet Health Report</h2>

            <label className="input-label">Enter the name of your pet</label>
            <input
              className="text-input"
              value={petName}
              onChange={e => setPetName(e.target.value)}
            />

            <label className="input-label">
              Enter the age of your pet <span>(approx)</span>
            </label>
            <input
              className="text-input"
              value={petAge}
              onChange={e => setPetAge(e.target.value)}
            />

            <button
              className="primary-btn"
              disabled={!petName.trim()}
              onClick={() => setStep(2)}
            >
              Next
            </button>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <BreedPage
              reportMode
              onComplete={(data) => setBreedData(data)}
            />

            {breedData && (
              <button className="primary-btn" onClick={() => setStep(3)}>
                Next
              </button>
            )}
          </>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <>
            <RabiesPage
              reportMode
              onComplete={(data) => setRabiesData(data)}
            />

            {rabiesData && (
              <button className="primary-btn" onClick={() => setStep(4)}>
                Next
              </button>
            )}
          </>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <>
            <DetectDiseases
              reportMode
              onComplete={(results) => setDiseaseData(results)}
            />

            {diseaseData.length > 0 && (
              <button className="primary-btn" onClick={() => setStep(5)}>
                Next
              </button>
            )}
          </>
        )}

        {/* STEP 5 – SUMMARY */}
        {step === 5 && (
          <>
            <h2 className="page-title">Report Summary</h2>

            {/* ✅ ONLY uploaded image */}
            {breedData?.image && (
              <img src={breedData.image} className="summary-image" alt="Pet" />
            )}

            <div className="summary-block">
              <p><b>Name:</b> {petName}</p>
              <p><b>Age:</b> {petAge || "Not provided"}</p>
              <p>
                <b>Breed:</b> {breedData.breedName} (
                {(breedData.confidence * 100).toFixed(1)}%)
              </p>
              <p>
                <b>Rabies Risk:</b> {rabiesData.risk} (
                {(rabiesData.probability * 100).toFixed(1)}%)
              </p>
            </div>

            <div className="summary-box">
              <b>Possible Diseases</b>
              {diseaseData.map(d => (
                <p key={d.disease}>
                  • {d.disease}: {(d.probability * 100).toFixed(1)}%
                </p>
              ))}
            </div>

            <div className="recommendation">
              It is recommended to take your pet to the nearest veterinarian
              for professional assessment.
            </div>

            <div className="action-row">
              <button className="primary-btn" onClick={generatePDF}>
                Download / Print Report
              </button>
              <button
                className="secondary-btn"
                onClick={() => navigate("/vet")}
              >
                Find Nearest Vet
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
