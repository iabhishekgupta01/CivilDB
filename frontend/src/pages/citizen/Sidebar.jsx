// src/components/citizen/Sidebar.jsx
import React from "react";
import "../../styles/Sidebar.css";

export default function Sidebar({ active, setActive, user }) {
  const items = [
    { key: "dashboard", label: "Dashboard", icon: "🏠" },
    { key: "report", label: "Report Issue", icon: "📢" },
    { key: "myissues", label: "My Issues", icon: "📋" },
    { key: "gamification", label: "Gamification", icon: "🏅" },
    { key: "community", label: "Community", icon: "💬" },
    { key: "settings", label: "Settings", icon: "⚙️" },
  ];
  return (
    <nav className="sidebar">
      <div className="brand">
        <div className="logo">CivicLink</div>
        <div className="role">Citizen</div>
      </div>

      <ul className="nav-list">
        {items.map((it) => (
          <li
            key={it.key}
            className={`nav-item ${active === it.key ? "active" : ""}`}
            onClick={() => setActive(it.key)}
          >
            <span className="nav-ico">{it.icon}</span>
            <span className="nav-label">{it.label}</span>
          </li>
        ))}
      </ul>

      <div className="sidebar-bottom">
        <div className="small">Logged in as</div>
        <div className="user">{user?.name || "Citizen"}</div>
      </div>
    </nav>
  );
}
