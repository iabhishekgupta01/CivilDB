import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import "./SignupForm.css";
import DynamicBackground from "../../components/DynamicBackground.jsx";
import { AuthContext } from "../../context/AuthContext";

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("citizen");
  const [scrollY, setScrollY] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const user = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        role
      });

      setSuccess(`Signed up successfully as ${user.role}. Redirecting...`);

      if (user?.role === "citizen") navigate("/citizen");
      else if (user?.role === "staff") navigate("/government");
      else if (user?.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (apiError) {
      setError(apiError.message || "Unable to sign up. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderSVG = () => {
    const transformStyle = {
      transform: `translateY(${scrollY * 0.15}px)`,
      transition: "transform 0.3s ease",
    };

    switch (role) {
      case "citizen":
        return (
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none" style={transformStyle}>
            <circle cx="12" cy="7" r="5" fill="#00C6FF" />
            <path d="M4 21C4 16.58 7.58 13 12 13C16.42 13 20 16.58 20 21H4Z" fill="#0072FF" />
          </svg>
        );
      case "staff":
        return (
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none" style={transformStyle}>
            <circle cx="12" cy="6" r="4" fill="#00C6FF" />
            <path d="M6 22C6 17.58 9.58 14 14 14C18.42 14 22 17.58 22 22H6Z" fill="#0072FF" />
            <rect x="11" y="10" width="2" height="5" fill="#00C6FF" />
          </svg>
        );
      case "admin":
        return (
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none" style={transformStyle}>
            <circle cx="12" cy="5" r="5" fill="#00C6FF" />
            <path d="M3 22C3 16.48 7.48 12 12 12C16.52 12 21 16.48 21 22H3Z" fill="#0072FF" />
            <polygon points="12,10 14,14 10,14" fill="#00C6FF" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="signup-page">
      <DynamicBackground />
      <div className="signup-card">
        {renderSVG()}
        <h1 className="signup-title">Create Your Account</h1>
        <p className="signup-subtitle">Join CivicLink and make your voice heard</p>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={e => setName(e.target.value)}
          className="signup-input"
        />
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="signup-input"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="signup-input"
        />

        <select value={role} onChange={e => setRole(e.target.value)} className="signup-select">
          <option value="citizen">Citizen</option>
          <option value="staff">Government Staff</option>
          <option value="admin">Admin</option>
        </select>

        {error ? <p className="signup-feedback signup-feedback-error">{error}</p> : null}
        {success ? <p className="signup-feedback signup-feedback-success">{success}</p> : null}

        <button onClick={handleSignup} className="signup-button" disabled={isLoading}>
          {isLoading ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="signup-login-link">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")}>Login</span>
        </p>
      </div>
    </div>
  );
}
