// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }){
  const user = window.__DOGGO_USER__ || null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
