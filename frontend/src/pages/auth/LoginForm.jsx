import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./LoginForm.css";
import DynamicBackground from "../../components/DynamicBackground.jsx";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
   
   

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const user = await login({ email: email.trim(), password });
      setSuccess("Login successful. Redirecting...");

      if (user?.role === "citizen") navigate("/citizen");
      else if (user?.role === "staff") navigate("/government");
      else if (user?.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (apiError) {
      setError(apiError.message || "Unable to login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderSVG = () => {
    const transformStyle = {
      transform: `translateY(${scrollY * 0.15}px)`,
      transition: "transform 0.3s ease"
    };

    return (
      <svg width="120" height="120" viewBox="0 0 24 24" fill="none" style={transformStyle}>
        <circle cx="12" cy="7" r="5" fill="#00C6FF" />
        <path d="M4 21C4 16.58 7.58 13 12 13C16.42 13 20 16.58 20 21H4Z" fill="#0072FF" />
      </svg>
    );
  };

  return (
    <>
    <Navbar></Navbar>
    <div className="login-page">
      <DynamicBackground />
      <div className="login-card">
        {renderSVG()}
        <h1 className="login-title">CivicLink Login</h1>
        <p className="login-subtitle">Access your dashboard based on your role</p>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="login-input"
        />
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="login-input"
        />
        {error ? <p className="login-feedback login-feedback-error">{error}</p> : null}
        {success ? <p className="login-feedback login-feedback-success">{success}</p> : null}
        <button onClick={handleLogin} className="login-button" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
        <p className="signup-login-link">
          Don't have an account ?{" "}
          <span onClick={() => navigate("/signup")}>Signup</span>
        </p>
      </div>
    </div>
    <Footer></Footer>
    </>
  );
}
