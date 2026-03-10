import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './NewIssueCard.css';

// --- INLINE SVG ICONS ---
const Icons = {
  ChevronDown: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  MapPin: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>,
  Clock: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>,
  ThumbsUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>,
  AlertTriangle: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  Upload: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>,
};

// --- MOCK DATA WITH VARIOUS STATUSES ---
const initialIssues = [
  { id: 201, title: "Major water pipeline leak at Palasia Square", category: "Water", status: "Verified", imageUrl: 'https://picsum.photos/800/600?random=1', location: "Palasia Square, Indore", date: "10 Sep 2025, 08:00 AM", upvotes: 12, userHasUpvoted: false, timeline: [ { id: 't1a', status: 'Verified', date: 'Sep 10, 2025', details: 'Confirmed by multiple citizens.' }, { id: 't1b', status: 'Issued', date: 'Sep 10, 2025', details: 'Reported by Priya S.' } ] },
  { id: 202, title: "Fallen tree blocking road near Lantern Square", category: "Roads", status: "Issued", imageUrl: 'https://picsum.photos/800/600?random=2', location: "Lantern Square, Indore", date: "10 Sep 2025, 07:30 AM", upvotes: 3, userHasUpvoted: false, timeline: [ { id: 't2a', status: 'Issued', date: 'Sep 10, 2025', details: 'Reported by Rohan V. Awaiting verification.' } ] },
  { id: 204, title: "Streetlight outage in Scheme 78", category: "Electricity", status: "Resolved", imageUrl: 'https://picsum.photos/800/600?random=4', location: "Scheme 78, Indore", date: "08 Sep 2025, 09:30 PM", upvotes: 8, userHasUpvoted: true, authorityFeedback: "A faulty transformer was identified and replaced. The issue is now resolved.", timeline: [ { id: 't4a', status: 'Resolved', date: 'Sep 09, 2025', details: 'Transformer replaced. Case closed.' }, { id: 't4b', status: 'In Progress', date: 'Sep 09, 2025', details: 'Technician dispatched.' } ] },
];

const issueCategories = ["All", "Roads", "Water", "Electricity", "Sanitation"];

// --- HELPER COMPONENTS ---
const StatusTimeline = ({ timeline }) => {
    return (
        <div className="timeline">
            {timeline.map((item) => (
                <div key={item.id} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                        <div className="timeline-header">
                            <span className="timeline-status">{item.status}</span>
                            <span className="timeline-date">{item.date}</span>
                        </div>
                        <p className="timeline-details">{item.details}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

const NewIssueCard = ({ issue, onUpvote, onDispute }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDisputing, setIsDisputing] = useState(false);

  const handleDisputeSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDispute(issue.id);
    setIsDisputing(false);
    setIsExpanded(false);
  };

  const renderActions = () => {
    if (issue.status === 'Resolved') {
      return (
        <div className="card-actions-resolved">
          <button className="btn-confirm"><Icons.ThumbsUp size={16}/> Confirm</button>
          <button className="btn-dispute" onClick={(e) => { e.stopPropagation(); setIsDisputing(true); }}><Icons.AlertTriangle size={16}/> Dispute</button>
        </div>
      );
    }
    return (
        <button className={`upvote-btn ${issue.userHasUpvoted ? 'upvoted' : ''}`} onClick={(e) => { e.stopPropagation(); onUpvote(issue.id); }}>
            <Icons.Check/> {issue.upvotes}
        </button>
    );
  };

  return (
    <motion.div
      layout
      className="issue-card"
      onClick={() => setIsExpanded(!isExpanded)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="card-bg-image" style={{ backgroundImage: `url(${issue.imageUrl})` }}></div>
      <div className="card-bg-overlay"></div>
      <motion.div className="card-content" layout="position">
        <div className="card-body">
            <span className="card-category">{issue.category}</span>
            <h3>{issue.title}</h3>
            <div className="card-meta">
                <div className="meta-item"><Icons.MapPin/><span>{issue.location}</span></div>
                <div className="meta-item"><Icons.Clock/><span>{issue.date}</span></div>
            </div>
        </div>
        <div className="card-footer">
            {renderActions()}
            <motion.div className="card-chevron" animate={{ rotate: isExpanded ? 180 : 0 }}><Icons.ChevronDown /></motion.div>
        </div>
      </motion.div>
      <AnimatePresence>
        {isExpanded && (
            <motion.div className="card-details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()}>
                {!isDisputing ? (
                    <>
                        <div className="details-section"><h4>Status Progress</h4><StatusTimeline timeline={issue.timeline} /></div>
                        {issue.authorityFeedback && <div className="details-section"><h4>Authority Feedback</h4><p className="feedback-text">{issue.authorityFeedback}</p></div>}
                    </>
                ) : (
                    <div className="details-section dispute-form">
                        <h4>Submit a Dispute</h4><p>State why this issue is not resolved and provide new evidence.</p>
                        <form onSubmit={handleDisputeSubmit}>
                            <textarea className="form-input" placeholder="Reason for dispute..." required rows="3"></textarea>
                            <label className="upload-label">Upload New Proof<Icons.Upload size={16}/><input type="file" accept="image/*" required/></label>
                            <div className="dispute-actions"><button type="button" className="btn-secondary" onClick={(e) => { e.stopPropagation(); setIsDisputing(false); }}>Cancel</button><button type="submit" className="btn-danger">Submit Dispute</button></div>
                        </form>
                    </div>
                )}
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- MAIN PAGE COMPONENT ---
export default function IssueFeed() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [issues, setIssues] = useState(initialIssues);

  const handleUpvote = (issueId) => {
    setIssues(prev => prev.map(issue => {
      if (issue.id === issueId && !issue.userHasUpvoted) {
        return { ...issue, userHasUpvoted: true, upvotes: issue.upvotes + 1 };
      }
      return issue;
    }));
  };
  
  const handleDispute = (issueId) => {
    alert(`Dispute for issue #${issueId} has been submitted for review. (Demo)`);
  };
  
  const filteredIssues = useMemo(() => issues.filter(issue => 
    activeFilter === 'All' || issue.category === activeFilter
  ), [issues, activeFilter]);

  return (
    <div className="issue-feed-page">
      <div className="feed-header">
        <h1>Community Issue Feed</h1>
        <p>Browse, verify, and provide feedback on issues in your area.</p>
      </div>
      <div className="filter-bar">
          {issueCategories.map(category => ( <button key={category} className={`filter-btn ${activeFilter === category ? 'active' : ''}`} onClick={() => setActiveFilter(category)}>{category}</button>))}
      </div>
      <div className="issue-list">
        <AnimatePresence>
            {filteredIssues.map(issue => ( <NewIssueCard key={issue.id} issue={issue} onUpvote={handleUpvote} onDispute={handleDispute}/>))}
        </AnimatePresence>
      </div>
    </div>
  );
}