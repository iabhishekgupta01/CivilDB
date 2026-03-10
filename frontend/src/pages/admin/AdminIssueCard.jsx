import React, { useState } from "react";

export default function AdminIssueCard({ issue, onResolve }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const resolve = async (decision) => {
    setBusy(true);
    try {
      await onResolve(issue._id, {
        decision,
        adminNote: note.trim() || undefined
      });
      setNote("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-card">
      <p><strong>Issue:</strong> {issue.issueId?.title || "Untitled"}</p>
      <p><strong>Issue Category:</strong> {issue.issueId?.category || "N/A"}</p>
      <p><strong>Current Issue Status:</strong> {issue.issueId?.status || "N/A"}</p>
      <p><strong>Dispute Status:</strong> {issue.status}</p>
      <p><strong>Raised By:</strong> {issue.raisedBy?.name || "Citizen"}</p>
      <p><strong>Reason:</strong> {issue.reason}</p>

      <div className="admin-card-row">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional admin note"
          disabled={busy}
        />
      </div>

      <div className="admin-card-row">
        <button disabled={busy} onClick={() => resolve("accepted")}>{busy ? "Saving..." : "Accept Dispute"}</button>
        <button disabled={busy} onClick={() => resolve("rejected")}>{busy ? "Saving..." : "Reject Dispute"}</button>
      </div>
    </div>
  );
}
