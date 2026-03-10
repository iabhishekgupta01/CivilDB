import React, { useState } from "react";

export default function IssueCardGov({ issue, onUpdateStatus }) {
  const [status, setStatus] = useState(issue.status);
  const [proof, setProof] = useState(null);

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    onUpdateStatus(issue.id, e.target.value);
  };

  const handleUploadProof = (e) => {
    setProof(e.target.files[0]);
  };

  const handleSubmitProof = () => {
    if (proof) {
      alert(`Proof uploaded for issue: ${issue.description}`);
    } else {
      alert("Please select a file to upload.");
    }
  };

  return (
    <div style={{ border: "1px solid gray", padding: "10px", margin: "10px 0" }}>
      <p><strong>Description:</strong> {issue.description}</p>
      <p>
        <strong>Status:</strong>{" "}
        <select value={status} onChange={handleStatusChange}>
          <option value="Verified">Verified</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </p>

      {status === "Resolved" && (
        <div>
          <input type="file" onChange={handleUploadProof} />
          <button onClick={handleSubmitProof}>Upload Proof</button>
        </div>
      )}
    </div>
  );
}
