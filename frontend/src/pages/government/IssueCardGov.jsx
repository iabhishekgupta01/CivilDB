import React, { useState } from "react";
import { prettyStatus, toRelativeTime } from "../../utils/issueFormat";
import { issueService } from "../../services/issueService";

const STATUS_OPTIONS = ["verified", "in_progress", "resolved", "rejected"];

export default function IssueCardGov({ issue, onUpdateStatus }) {
  const [status, setStatus] = useState(issue.status || "verified");
  const [note, setNote] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const getCoordinates = async () => {
    const issueLat = issue?.location?.coordinates?.[1];
    const issueLon = issue?.location?.coordinates?.[0];

    if (Number.isFinite(issueLat) && Number.isFinite(issueLon)) {
      return { lat: issueLat, lon: issueLon, accuracyM: 50 };
    }

    if (!navigator.geolocation) {
      throw new Error("Location is unavailable; please enable location permissions");
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            accuracyM: position.coords.accuracy
          });
        },
        () => reject(new Error("Unable to get location for resolution proof upload")),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  const submitUpdate = async () => {
    setBusy(true);
    setError("");

    try {
      let proofMediaId;

      if (status === "resolved") {
        if (!proofFile) {
          setError("Resolution proof image is required to mark issue as resolved.");
          return;
        }

        const coords = await getCoordinates();
        const capture = await issueService.createCaptureSession();
        const upload = await issueService.uploadResolutionProof({
          file: proofFile,
          captureSessionId: capture.captureSessionId,
          nonce: capture.nonce,
          latitude: coords.lat,
          longitude: coords.lon,
          accuracyM: coords.accuracyM,
          deviceCapturedAt: new Date().toISOString()
        });

        proofMediaId = upload.media.id;
      }

      await onUpdateStatus(issue._id, {
        toStatus: status,
        note: note.trim() || undefined,
        proofMediaId
      });

      setNote("");
      setProofFile(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gov-card">
      <p><strong>{issue.title}</strong></p>
      <p>{issue.description}</p>
      <p><strong>Reporter:</strong> {issue.reporterId?.name || "Citizen"}</p>
      <p><strong>Current Status:</strong> {prettyStatus(issue.status)}</p>
      <p><strong>Created:</strong> {toRelativeTime(issue.createdAt)}</p>
      {issue.disputeWindowEndsAt && issue.status === "resolved" ? (
        <p><strong>Dispute Window Ends:</strong> {new Date(issue.disputeWindowEndsAt).toLocaleString()}</p>
      ) : null}

      <div className="gov-card-row">
        <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={busy}>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{prettyStatus(opt)}</option>
          ))}
        </select>

        {status === "resolved" ? (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProofFile(e.target.files?.[0] || null)}
            disabled={busy}
          />
        ) : null}

        <input
          type="text"
          placeholder="Optional note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={busy}
        />
        <button onClick={submitUpdate} disabled={busy}>{busy ? "Updating..." : "Update"}</button>
      </div>

      {error ? <p className="gov-card-error">{error}</p> : null}
    </div>
  );
}
