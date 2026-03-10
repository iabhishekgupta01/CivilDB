import React, { useEffect, useState } from "react";
import AdminIssueCard from "./AdminIssueCard";
import { issueService } from "../../services/issueService";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [disputedIssues, setDisputedIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDisputes = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await issueService.getAdminDisputes();
      setDisputedIssues(data.disputes || []);
    } catch (err) {
      setError(err.message || "Failed to load disputes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDisputes();
  }, []);

  const handleResolveDispute = async (id, payload) => {
    try {
      setError("");
      setSuccess("");
      await issueService.reviewDispute(id, payload);
      setDisputedIssues((prev) => prev.filter((item) => item._id !== id));
      setSuccess(`Dispute ${payload.decision} successfully.`);
    } catch (err) {
      setError(err.message || "Failed to review dispute");
      throw err;
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p>Resolve disputes, approve/reject reported issues, and manage reliability scores.</p>

      <button onClick={loadDisputes} disabled={loading}>{loading ? "Refreshing..." : "Refresh Disputes"}</button>

      {error && <div className="admin-message error">{error}</div>}
      {success && <div className="admin-message success">{success}</div>}

      {!loading && disputedIssues.length === 0 && <p className="admin-empty">No open disputes found.</p>}

      {disputedIssues.map((issue) => (
        <AdminIssueCard
          key={issue._id}
          issue={issue}
          onResolve={handleResolveDispute}
        />
      ))}
    </div>
  );
}
