import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthContext } from "./context/AuthContext.jsx";
import LoginForm from "./pages/auth/LoginForm.jsx";
import SignupForm from "./pages/auth/SignupForm.jsx";
import RoleSelector from "./pages/auth/RoleSelector.jsx";
import CitizenDashboard from "./pages/citizen/CitizenDashboard.jsx";
import GovDashboard from "./pages/government/GovDashboard.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthProvider from './context/AuthContext.jsx';

export default function AppRoutes() {
  const { user, isBootstrapping } = useContext(AuthContext);

  if (isBootstrapping) {
    return null;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      
      <Route path="/login" element={<LoginForm />} />
      <Route path="/signup" element={<SignupForm />} />
      <Route path="/role" element={<RoleSelector />} />

      <Route
        path="/citizen"
        element={user?.role === "citizen" ? <CitizenDashboard /> : <Navigate to="/" />}
      />
      <Route
        path="/government"
        element={user?.role === "staff" ? <GovDashboard /> : <Navigate to="/" />}
      />
      <Route
        path="/admin"
        element={user?.role === "admin" ? <AdminDashboard /> : <Navigate to="/" />}
      />
    
    </Routes>
  );
}

