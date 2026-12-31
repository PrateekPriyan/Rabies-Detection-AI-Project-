// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Layout/Navbar";
import Sidebar from "./components/Layout/Sidebar";
import Splash from "./pages/Splash";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Forgot from "./pages/Forgot";
import Dashboard from "./pages/Dashboard";
import BreedPage from "./pages/BreedPage";
import RabiesPage from "./pages/RabiesPage";
import Profile from "./pages/Profile";
import History from "./pages/History";
import DetectDiseases from "./pages/DetectDiseases";
import HealthReport from "./pages/HealthReport";
import ProtectedRoute from "./components/ProtectedRoute";
import VetPage from "./pages/VetPage";   // ✅ ADD THIS

function AppContent(){
  const user = window.__DOGGO_USER__ || null;
  const location = useLocation();
  const isAuthPage = ['/', '/login', '/signup', '/forgot'].includes(location.pathname);

  return (
    <>
      <Navbar />
      {user && !isAuthPage && <Sidebar />}
      <main style={{ paddingTop: 84, paddingLeft: user && !isAuthPage ? 120 : 24, paddingRight: 24 }}>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/breed" element={<ProtectedRoute><BreedPage /></ProtectedRoute>} />
          <Route path="/rabies" element={<ProtectedRoute><RabiesPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/detect-diseases" element={<ProtectedRoute><DetectDiseases /></ProtectedRoute>} />
          <Route path="/health-report" element={<ProtectedRoute><HealthReport /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/vet" element={<VetPage />} />

        </Routes>
      </main>
    </>
  );
}

export default function App(){
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
