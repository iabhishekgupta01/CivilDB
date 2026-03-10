import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { issueService, resolveMediaUrl } from "../../services/issueService";
import { toRelativeTime } from "../../utils/issueFormat";
import ToastMessage from "../../components/ToastMessage.jsx";
import "../../styles/Community.css";

const Icons = {
  MapPin: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>,
  TrendingUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  Users: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
};

const TabButton = ({ label, icon, active, onClick }) => (
  <button className={`tab-button ${active ? "active" : ""}`} onClick={onClick}>
    {icon}
    <span>{label}</span>
  </button>
);

const IssueCard = ({ issue, onVerify }) => (
  <motion.div
    className="issue-card"
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.5 }}
    transition={{ type: "spring", stiffness: 100, damping: 20 }}
  >
    <img src={issue.imageUrl || "https://picsum.photos/seed/fallback-issue/600/400"} alt={issue.title} className="card-image" />
    <div className="card-content">
      <div className="card-header">
        <span className="card-category">{issue.category}</span>
        <span className="card-timestamp">{issue.timestamp}</span>
      </div>
      <h4>{issue.title}</h4>
      <p className="card-reporter">Reported by: <strong>{issue.user}</strong></p>
      <div className="card-footer">
        <div className="verifications">{issue.verifications} Verifications</div>
        <button className={`verify-btn ${issue.verified ? "verified" : ""}`} onClick={() => onVerify(issue.id)} disabled={issue.verified}>
          <Icons.Check />
          <span>{issue.verified ? "Verified" : "Verify"}</span>
        </button>
      </div>
    </div>
  </motion.div>
);

export default function Community() {
  const [activeTab, setActiveTab] = useState("nearby");
  const [nearbyIssues, setNearbyIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const mapIssues = (items = []) => items.map((item) => ({
    id: item._id,
    title: item.title,
    category: item.category,
    user: item.reporterId?.name || "Citizen",
    verifications: item.verificationsCount || 0,
    timestamp: toRelativeTime(item.createdAt),
    verified: ["verified", "in_progress", "resolved"].includes(item.status),
    imageUrl: resolveMediaUrl(item.primaryMediaId?.watermark?.processedUrl || item.primaryMediaId?.storage?.url),
    upvotes: item.upvotesCount || 0,
    rawStatus: item.status
  }));

  const loadIssues = async ({ nextPage = 1, append = false } = {}) => {
    if (append) setLoadingMore(true);
    else setLoading(true);

    setError("");
    try {
      const data = await issueService.listIssues({ page: nextPage, limit: 15 });
      const mapped = mapIssues(data.items || []);
      setPage(nextPage);
      setHasMore(nextPage < (data.pagination?.pages || 1));
      setNearbyIssues((prev) => (append ? [...prev, ...mapped] : mapped));
    } catch (err) {
      setError(err.message || "Failed to load community issues");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadIssues({ nextPage: 1, append: false });
  }, []);

  const handleVerify = async (id) => {
    try {
      setError("");
      setSuccess("");
      await issueService.verifyIssue(id);
      setNearbyIssues((prev) => prev.map((item) => {
        if (item.id !== id || item.verified) return item;
        return { ...item, verified: true, verifications: item.verifications + 1, rawStatus: "verified" };
      }));
      setSuccess("Issue verified successfully.");
    } catch (err) {
      setError(err.message || "Failed to verify issue");
    }
  };

  const trendingIssues = useMemo(
    () => [...nearbyIssues].sort((a, b) => (b.verifications + b.upvotes) - (a.verifications + a.upvotes)),
    [nearbyIssues]
  );

  const topCitizens = useMemo(() => {
    const scores = {};
    nearbyIssues.forEach((issue) => {
      const current = scores[issue.user] || 0;
      scores[issue.user] = current + issue.verifications * 3 + issue.upvotes + (issue.rawStatus === "resolved" ? 5 : 0);
    });

    return Object.entries(scores)
      .map(([name, points], index) => ({
        id: `${name}-${index}`,
        name,
        points,
        avatar: `https://picsum.photos/seed/${encodeURIComponent(name)}/200/200`
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 8);
  }, [nearbyIssues]);

  return (
    <div className="community-page">
      <div className="community-header">
        <h1>Community Hub</h1>
        <p>Discover and verify issues reported by citizens in your area.</p>
        <button className="btn-primary report-new-btn"><Icons.Plus /> Report New Issue</button>
      </div>

      <div className="community-tabs">
        <TabButton label="Nearby Issues" icon={<Icons.MapPin />} active={activeTab === "nearby"} onClick={() => setActiveTab("nearby")} />
        <TabButton label="Trending" icon={<Icons.TrendingUp />} active={activeTab === "trending"} onClick={() => setActiveTab("trending")} />
        <TabButton label="Top Citizens" icon={<Icons.Users />} active={activeTab === "users"} onClick={() => setActiveTab("users")} />
      </div>

      {loading && <p>Loading community data...</p>}
      <ToastMessage type="error" message={error} onClose={() => setError("")} onRetry={() => loadIssues({ nextPage: page, append: page > 1 })} />
      <ToastMessage type="success" message={success} onClose={() => setSuccess("")} />

      <div className="community-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "nearby" && <div className="issue-list">{nearbyIssues.map((issue) => <IssueCard key={issue.id} issue={issue} onVerify={handleVerify} />)}</div>}
            {activeTab === "trending" && <div className="issue-list">{trendingIssues.map((issue) => <IssueCard key={issue.id} issue={issue} onVerify={handleVerify} />)}</div>}
            {activeTab === "users" && (
              <div className="user-list">
                {topCitizens.map((user, index) => (
                  <motion.div
                    className="user-card"
                    key={user.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ type: "spring", stiffness: 100, damping: 20, delay: index * 0.1 }}
                  >
                    <span className="user-rank">#{index + 1}</span>
                    <img src={user.avatar} alt={user.name} className="user-avatar" />
                    <div className="user-info">
                      <span className="user-name">{user.name}</span>
                      <span className="user-points">{user.points.toLocaleString()} pts</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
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
