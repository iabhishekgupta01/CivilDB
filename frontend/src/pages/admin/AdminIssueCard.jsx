import React from "react";

export default function AdminIssueCard({ issue, onResolve }) {
  return (
    <div style={{ border: "1px solid gray", padding: "10px", margin: "10px 0" }}>
      <p><strong>Description:</strong> {issue.description}</p>
      <p><strong>Reporter:</strong> {issue.reporter}</p>
      <p><strong>Status:</strong> {issue.status}</p>
      <p>
        <strong>Proof Uploaded:</strong> {issue.proofUploaded ? "Yes" : "No"}
      </p>

      <button onClick={() => onResolve(issue.id, "approve")}>Approve Resolution</button>
      <button onClick={() => onResolve(issue.id, "reject")}>Reject Resolution</button>
    </div>
  );
}
