import React from "react";

export default function DuplicateIssueModal({ onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        top: "30%",
        left: "30%",
        width: "40%",
        background: "white",
        border: "1px solid black",
        padding: "20px",
        zIndex: 1000,
      }}
    >
      <h3>Possible Duplicate Issue Found</h3>
      <p>There might already be a similar issue reported nearby.</p>
      <button onClick={() => { alert("Existing issue verified!"); onClose(); }}>
        Select Existing Issue
      </button>
      <button onClick={() => { alert("Creating new issue!"); onClose(); }}>
        Proceed with New Issue
      </button>
    </div>
  );
}

