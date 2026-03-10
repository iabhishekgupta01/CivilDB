import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { issueService, resolveMediaUrl } from "../../services/issueService";
import { prettyStatus, toRelativeTime } from "../../utils/issueFormat";
import ToastMessage from "../../components/ToastMessage.jsx";
import "../../styles/MyIssues.css";

const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const StatusTimeline = ({ timeline }) => (
  <div className="timeline">
    {timeline.map((item) => (
      <div key={item._id || `${item.toStatus}-${item.createdAt}`} className="timeline-item">
        <div className="timeline-dot"></div>
        <div className="timeline-content">
          <span className="timeline-status">{prettyStatus(item.toStatus)}</span>
          <span className="timeline-date">{new Date(item.createdAt).toLocaleString()}</span>
          <p className="timeline-details">{item.note || "Status updated"}</p>
        </div>
      </div>
    ))}
  </div>
);

const DisputeModal = ({ reason, error, loading, onChange, onClose, onSubmit }) => (
  <div className="dispute-modal-backdrop" onClick={onClose}>
    <div className="dispute-modal" onClick={(event) => event.stopPropagation()}>
      <h3>Raise Dispute</h3>
      <p>Explain why this issue should not be marked resolved.</p>
      <textarea
        className={`dispute-textarea ${error ? "error" : ""}`}
        rows={4}
        value={reason}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Enter at least 10 characters"
        maxLength={1500}
      />
      <div className="dispute-meta">
        <span>{reason.trim().length}/1500</span>
      </div>
      {error ? <p className="dispute-error">{error}</p> : null}
      <div className="dispute-actions">
        <button type="button" className="btn-share" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button type="button" className="btn-dispute" onClick={onSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Submit Dispute"}
        </button>
      </div>
    </div>
  </div>
);

const IssueCard = ({ issue, isExpanded, onExpand, timeline, onDisputeOpen }) => {
  const classNameStatus = (issue.status || "issued").replace(/_/g, "-");
  const imageUrl = resolveMediaUrl(issue.primaryMediaId?.processedUrl || issue.primaryMediaId?.storage?.url);

  return (
    <motion.div
      layout
      className={`issue-card-container ${classNameStatus}`}
      onClick={() => onExpand(issue._id)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 50, damping: 20 }}
    >
      <div className="card-bg-image" style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : "none" }}></div>
      <div className="card-bg-overlay"></div>
      <motion.div className="card-content" layout="position">
        <div className="card-header">
          <span className="card-points">{issue.upvotesCount || 0} support</span>
          <span className="card-status">{prettyStatus(issue.status)}</span>
        </div>
        <div className="card-body">
          <h3>{issue.title}</h3>
          <p className="card-description-snippet">{issue.description}</p>
        </div>
        <div className="card-footer">
          <span className="card-timestamp">{toRelativeTime(issue.createdAt)}</span>
          <motion.div className="card-chevron" animate={{ rotate: isExpanded ? 180 : 0 }}>
            <Chevron />
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div className="card-details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <div className="details-section">
              <h4>Status Progress</h4>
              <StatusTimeline timeline={timeline || []} />
            </div>

            {issue.authorityFeedback && (
              <div className="details-section">
                <h4>Authority Feedback</h4>
                <p className="feedback-text">{issue.authorityFeedback}</p>
              </div>
            )}

            {issue.status === "resolved" && (
              <div className="card-actions">
                <button className="btn-dispute" onClick={(event) => onDisputeOpen(event, issue._id)}>
                  Raise Dispute
                </button>
              </div>
            )}

            {issue.status === "disputed" && (
              <div className="card-actions">
                <button className="btn-share" disabled>
                  Dispute Submitted
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function MyIssues() {
  const [issues, setIssues] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [timelineMap, setTimelineMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [disputeState, setDisputeState] = useState({ open: false, issueId: null, reason: "", error: "" });
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  const loadMyIssues = async ({ nextPage = 1, append = false } = {}) => {
    if (append) setLoadingMore(true);
    else setLoading(true);

    setError("");
    try {
      const data = await issueService.listIssues({ my: true, page: nextPage, limit: 10 });
      setPage(nextPage);
      setHasMore(nextPage < (data.pagination?.pages || 1));
      setIssues((prev) => (append ? [...prev, ...(data.items || [])] : (data.items || [])));
    } catch (err) {
      setError(err.message || "Failed to load your issues");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadMyIssues({ nextPage: 1, append: false });
  }, []);

  const issueIds = useMemo(() => new Set(issues.map((item) => item._id)), [issues]);

  const handleExpand = async (issueId) => {
    const next = expandedId === issueId ? null : issueId;
    setExpandedId(next);
    if (!next || timelineMap[next] || !issueIds.has(next)) return;

    try {
      const data = await issueService.getIssueById(next);
      setTimelineMap((prev) => ({ ...prev, [next]: data.timeline || [] }));
    } catch (_err) {
      setTimelineMap((prev) => ({ ...prev, [next]: [] }));
    }
  };

  const handleDisputeOpen = (event, issueId) => {
    event.stopPropagation();
    setDisputeState({ open: true, issueId, reason: "", error: "" });
  };

  const handleDisputeSubmit = async () => {
    const normalizedReason = disputeState.reason.trim();
    if (normalizedReason.length < 10) {
      setDisputeState((prev) => ({ ...prev, error: "Dispute reason must be at least 10 characters." }));
      return;
    }

    if (normalizedReason.length > 1500) {
      setDisputeState((prev) => ({ ...prev, error: "Dispute reason cannot exceed 1500 characters." }));
      return;
    }

    try {
      setDisputeSubmitting(true);
      setError("");
      await issueService.createDispute(disputeState.issueId, {
        reason: normalizedReason,
        evidenceMediaIds: []
      });

      setSuccess("Dispute submitted for admin review.");
      setIssues((prev) => prev.map((item) => (item._id === disputeState.issueId ? { ...item, status: "disputed" } : item)));
      setDisputeState({ open: false, issueId: null, reason: "", error: "" });
    } catch (err) {
      const fieldError = err?.details?.fieldErrors?.reason?.[0];
      if (fieldError) {
        setDisputeState((prev) => ({ ...prev, error: fieldError }));
      } else {
        setError(err.message || "Failed to submit dispute");
      }
    } finally {
      setDisputeSubmitting(false);
    }
  };

  return (
    <div className="my-issues-container">
      <div className="my-issues-header">
        <h1>My Issues</h1>
        <p>Track the progress of reports you've submitted.</p>
      </div>

      {loading && <p>Loading your issues...</p>}
      <ToastMessage type="error" message={error} onClose={() => setError("")} onRetry={() => loadMyIssues({ nextPage: page, append: page > 1 })} />
      <ToastMessage type="success" message={success} onClose={() => setSuccess("")} />

      <div className="issues-list">
        {!loading && issues.length === 0 && <p>No issues reported yet.</p>}
        {issues.map((issue) => (
          <IssueCard
            key={issue._id}
            issue={issue}
            isExpanded={expandedId === issue._id}
            onExpand={handleExpand}
            timeline={timelineMap[issue._id]}
            onDisputeOpen={handleDisputeOpen}
          />
        ))}
      </div>

      {!loading && hasMore && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}>
          <button className="btn-share" onClick={() => loadMyIssues({ nextPage: page + 1, append: true })} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      )}

      {disputeState.open ? (
        <DisputeModal
          reason={disputeState.reason}
          error={disputeState.error}
          loading={disputeSubmitting}
          onChange={(value) => setDisputeState((prev) => ({ ...prev, reason: value, error: "" }))}
          onClose={() => {
            if (!disputeSubmitting) {
              setDisputeState({ open: false, issueId: null, reason: "", error: "" });
            }
          }}
          onSubmit={handleDisputeSubmit}
        />
      ) : null}
    </div>
  );
}