import React from "react";

const RoleSelector = ({ selectedRole, setSelectedRole }) => {
  return (
    <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
      {["citizen", "ngo", "staff", "admin"].map((role) => (
        <button
          key={role}
          onClick={() => setSelectedRole(role)}
          style={{
            padding: "10px 20px",
            border: selectedRole === role ? "2px solid green" : "1px solid gray",
            background: selectedRole === role ? "#4CAF50" : "#fff",
            color: selectedRole === role ? "#fff" : "#000",
            cursor: "pointer",
          }}
        >
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </button>
      ))}
    </div>
  );
};

export default RoleSelector;
