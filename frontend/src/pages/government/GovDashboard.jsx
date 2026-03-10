import React, { useState } from "react";
import IssueCardGov from "./IssueCardGov";

export default function GovDashboard() {
  const [issues, setIssues] = useState([
    { id: 1, description: "Pothole on Main St.", status: "Verified" },
    { id: 2, description: "Broken streetlight", status: "Verified" },
  ]);

  const handleStatusUpdate = (id, newStatus) => {
    setIssues(prev =>
      prev.map(issue => issue.id === id ? { ...issue, status: newStatus } : issue)
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Government Dashboard</h1>
      <p>View verified issues, assign tasks, and upload proof of resolution.</p>

      <div>
        {issues.map(issue => (
          <IssueCardGov
            key={issue.id}
            issue={issue}
            onUpdateStatus={handleStatusUpdate}
          />
        ))}
      </div>
    </div>
  );
}
