
import './App.css'

import React from "react";
import LoginForm from "./pages/auth/LoginForm.jsx";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from './context/AuthContext.jsx';
import AppRoutes from "./routes.jsx"


function App() {
  return (
    <BrowserRouter>
 <AuthProvider>
     
        <AppRoutes />
     </AuthProvider>
    </BrowserRouter>
  );
}

export default App;


