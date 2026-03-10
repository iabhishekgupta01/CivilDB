import React, { useState } from "react";
import AdminIssueCard from "./AdminIssueCard";

export default function AdminDashboard() {
  const [disputedIssues, setDisputedIssues] = useState([
    {
      id: 1,
      description: "Broken streetlight on Elm St.",
      status: "Disputed",
      proofUploaded: true,
      reporter: "Ravi",
    },
    {
      id: 2,
      description: "Pothole on Main St.",
      status: "Disputed",
      proofUploaded: false,
      reporter: "Priya",
    },
  ]);

  const handleResolveDispute = (id, action) => {
    setDisputedIssues(prev =>
      prev.map(issue =>
        issue.id === id ? { ...issue, status: action === "approve" ? "Resolved" : "Rejected" } : issue
      )
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Admin Dashboard</h1>
      <p>Resolve disputes, approve/reject reported issues, and manage reliability scores.</p>

      {disputedIssues.map(issue => (
        <AdminIssueCard
          key={issue.id}
          issue={issue}
          onResolve={handleResolveDispute}
        />
      ))}
    </div>
  );
}
