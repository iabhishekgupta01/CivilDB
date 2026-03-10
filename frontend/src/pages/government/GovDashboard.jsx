import React, { useEffect, useState } from "react";
import IssueCardGov from "./IssueCardGov";
import { issueService } from "../../services/issueService";
import "./GovDashboard.css";

export default function GovDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadQueue = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await issueService.getStaffQueue();
      setIssues(data.issues || []);
    } catch (err) {
      setError(err.message || "Failed to load staff queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleStatusUpdate = async (id, payload) => {
    try {
      setError("");
      setSuccess("");
      const response = await issueService.updateIssueStatus(id, payload);
      const updated = response.issue;
      setIssues((prev) => prev.map((item) => (item._id === id ? { ...item, ...updated } : item)));
      setSuccess(`Updated issue status to ${updated.status}.`);
    } catch (err) {
      setError(err.message || "Failed to update issue status");
      throw err;
    }
  };

  return (
    <div className="gov-dashboard">
      <h1>Government Dashboard</h1>
      <p>View verified issues, assign tasks, and upload proof of resolution.</p>

      <div className="gov-toolbar">
        <button onClick={loadQueue} disabled={loading}>{loading ? "Refreshing..." : "Refresh Queue"}</button>
      </div>

      {error && <div className="gov-message error">{error}</div>}
      {success && <div className="gov-message success">{success}</div>}

      <div>
        {!loading && issues.length === 0 && <p className="gov-empty">No issues currently in staff queue.</p>}
        {issues.map((issue) => (
          <IssueCardGov
            key={issue._id}
            issue={issue}
            onUpdateStatus={handleStatusUpdate}
          />
        ))}
      </div>
    </div>
  );
}
