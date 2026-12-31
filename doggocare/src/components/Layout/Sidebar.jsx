import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: "🏠" },
    { to: "/breed", label: "Breed Detection", icon: "🐕" },
    { to: "/rabies", label: "Rabies Risk Detection", icon: "☣️" },
    { to: "/detect-diseases", label: "Detect Possible Diseases", icon: "🩺" },
    { to: "/health-report", label: "Generate Health Report", icon: "📄" },
    { to: "/history", label: "History", icon: "🕒" },
    { to: "/vet", label: "Vet Help", icon: "🏥" },
    { to: "/profile", label: "Profile", icon: "👤" }
  ];

  return (
    <aside style={{
      width: 220,
      position: "fixed",
      top: 72,
      bottom: 0,
      background: "#fff",
      padding: 20
    }}>
      {links.map(l => (
        <NavLink
          key={l.to}
          to={l.to}
          style={({ isActive }) => ({
            display: "block",
            padding: 12,
            marginBottom: 8,
            borderRadius: 10,
            textDecoration: "none",
            fontWeight: 600,
            background: isActive ? "#ffe4cf" : "transparent"
          })}
        >
          {l.icon} {l.label}
        </NavLink>
      ))}
    </aside>
  );
}
