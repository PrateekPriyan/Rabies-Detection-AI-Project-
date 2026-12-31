// src/pages/VetPage.jsx
import React from "react";

export default function VetPage() {
  function openMapsSearch(q) {
    const url = `https://www.google.com/maps/search/${encodeURIComponent(q)}`;
    window.open(url, "_blank");
  }

  function openMapsAtLocation(lat, lon) {
    const url = `https://www.google.com/maps/search/veterinary+clinic+near+me/@${lat},${lon},14z`;
    window.open(url, "_blank");
  }

  async function useMyLocation() {
    if (!navigator.geolocation) return alert("Geolocation not supported in this browser.");
    navigator.geolocation.getCurrentPosition(
      (pos) => openMapsAtLocation(pos.coords.latitude, pos.coords.longitude),
      (err) => alert("Could not get location: " + err.message)
    );
  }

  return (
    <div style={{ marginLeft: 240, padding: 40 }}>
      <h1 style={{ color: "var(--nav-brown)", marginBottom: 8 }}>Nearby Veterinary Help</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        <div className="glass" style={{ padding: 20 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <img src="/assets/icons/paw.png" alt="paw" style={{ width: 56, height: 56 }} />
            <div>
              <h2 style={{ margin: 0 }}>Emergency guidance</h2>
              <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
                If your dog shows aggressive behavior, excessive drooling,
                paralysis, or biting tendencies, consult a veterinarian immediately.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn-primary" onClick={() => openMapsSearch('veterinary clinic near me')}>Find Nearby Vets</button>
            <button className="btn" onClick={useMyLocation}>Use My Location</button>
            <button className="btn" onClick={() => openMapsSearch('emergency+vet+near+me')}>Emergency Vets</button>
          </div>

          <div style={{ marginTop: 18 }}>
            <h3 style={{ marginBottom: 8 }}>Quick actions</h3>
            <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)" }}>
              <li>Take your dog to the nearest clinic if bleeding or severe injury.</li>
              <li>Keep the dog calm and restrained to avoid further injury.</li>
              <li>Do not attempt to treat severe wounds at home without guidance.</li>
            </ul>
          </div>
        </div>

        <aside>
          <div className="glass" style={{ padding: 18 }}>
            <h3 style={{ marginTop: 0 }}>Tips</h3>
            <div style={{ color: "var(--muted)", fontSize: 14 }}>
              <p style={{ margin: "6px 0" }}><strong>What to bring:</strong> vaccination records, photos of symptoms, any wounds.</p>
              <p style={{ margin: "6px 0" }}><strong>When to call:</strong> sustained bleeding, difficulty breathing, seizures.</p>
              <p style={{ margin: "6px 0" }}><strong>Tele-vet:</strong> many clinics offer call/video triage — check the clinic listing.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
