import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { issueService, resolveMediaUrl } from "../../services/issueService";
import { prettyStatus, toRelativeTime } from "../../utils/issueFormat";
import ToastMessage from "../../components/ToastMessage.jsx";
import "./NewIssueCard.css";

const issueCategories = ["All"];

const IssueCard = ({ issue, onUpvote }) => (
  <motion.div
    layout
    className="issue-card"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
  >
    <div className="card-bg-image" style={{ backgroundImage: `url(${issue.imageUrl || "https://picsum.photos/seed/issue-fallback/800/600"})` }}></div>
    <div className="card-bg-overlay"></div>

    <div className="card-content">
      <div className="card-body">
        <span className="card-category">{issue.category}</span>
        <h3>{issue.title}</h3>
        <div className="card-meta">
          <div className="meta-item"><span>Status:</span><span>{prettyStatus(issue.status)}</span></div>
          <div className="meta-item"><span>Reported:</span><span>{toRelativeTime(issue.createdAt)}</span></div>
        </div>
      </div>

      <div className="card-footer">
        <button className="upvote-btn" onClick={() => onUpvote(issue._id)}>Support {issue.upvotesCount || 0}</button>
      </div>
    </div>
  </motion.div>
);

export default function IssueFeed() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const loadIssues = async ({ nextPage = 1, append = false } = {}) => {
    if (append) setLoadingMore(true);
    else setLoading(true);

    setError("");
    try {
      const data = await issueService.listIssues({ page: nextPage, limit: 15 });
      const mapped = (data.items || []).map((item) => ({
        ...item,
        imageUrl: resolveMediaUrl(item.primaryMediaId?.watermark?.processedUrl || item.primaryMediaId?.storage?.url)
      }));

      setPage(nextPage);
      setHasMore(nextPage < (data.pagination?.pages || 1));
      setIssues((prev) => (append ? [...prev, ...mapped] : mapped));
    } catch (err) {
      setError(err.message || "Failed to load issues");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadIssues({ nextPage: 1, append: false });
  }, []);

  const categories = useMemo(() => {
    const all = new Set(issueCategories);
    issues.forEach((issue) => all.add(issue.category));
    return Array.from(all);
  }, [issues]);

  const handleUpvote = async (issueId) => {
    try {
      await issueService.upvoteIssue(issueId);
      setIssues((prev) => prev.map((item) => (item._id === issueId ? { ...item, upvotesCount: (item.upvotesCount || 0) + 1 } : item)));
    } catch (err) {
      setError(err.message || "Unable to support issue");
    }
  };

  const filteredIssues = useMemo(
    () => issues.filter((issue) => activeFilter === "All" || issue.category === activeFilter),
    [issues, activeFilter]
  );

  return (
    <div className="issue-feed-page">
      <div className="feed-header">
        <h1>Community Issue Feed</h1>
        <p>Browse and support issues in your area.</p>
      </div>

      <div className="filter-bar">
        {categories.map((category) => (
          <button key={category} className={`filter-btn ${activeFilter === category ? "active" : ""}`} onClick={() => setActiveFilter(category)}>
            {category}
          </button>
        ))}
      </div>

      {loading && <p>Loading issues...</p>}
      <ToastMessage type="error" message={error} onClose={() => setError("")} onRetry={() => loadIssues({ nextPage: page, append: page > 1 })} />

      <div className="issue-list">
        <AnimatePresence>
          {!loading && filteredIssues.map((issue) => <IssueCard key={issue._id} issue={issue} onUpvote={handleUpvote} />)}
        </AnimatePresence>
      </div>

      {!loading && hasMore && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}>
          <button className="btn-primary" onClick={() => loadIssues({ nextPage: page + 1, append: true })} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}