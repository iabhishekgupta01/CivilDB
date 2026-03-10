import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/MyIssues.css';

// --- INLINE SVG ICONS ---
const Icons = {
  ChevronDown: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>,
  CheckCircle: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>,
  AlertTriangle: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  ThumbsUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>,
  Share: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>,
};

// --- MOCK DATA WITH FULL DETAILS ---
const mockIssues = [
  {
    id: 1,
    title: "Deep pothole on AB Road",
    description: "A large and dangerous pothole has formed near the main intersection, causing traffic slowdowns and posing a risk to vehicles.",
    category: "Roads & Infra",
    timestamp: "2 days ago",
    status: "In Progress",
    points: "+10",
    imageUrl: 'https://images.unsplash.com/photo-1593954358049-5c141154f428?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    timeline: [
        { status: "In Progress", date: "Sep 10, 2025", details: "Repair crew assigned by Public Works." },
        { status: "Verified", date: "Sep 9, 2025", details: "Confirmed by 5 other citizens and AI." },
        { status: "Issued", date: "Sep 8, 2025", details: "You reported this issue." }
    ],
    authorityFeedback: "Repair crew from the Public Works Department has been assigned. Expected resolution within 48 hours.",
  },
  {
    id: 2,
    title: "Streetlight outage near Crystal IT Park",
    description: "The main streetlight on the corner of the IT park has been out for three nights, creating a dark and unsafe area for pedestrians.",
    category: "Electricity",
    timestamp: "4 days ago",
    status: "Resolved",
    points: "+25",
    imageUrl: 'https://images.unsplash.com/photo-1620755938829-28723525b6a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    timeline: [
        { status: "Resolved", date: "Sep 7, 2025", details: "Faulty wiring was replaced." },
        { status: "In Progress", date: "Sep 6, 2025", details: "Technician assigned to investigate." },
        { status: "Issued", date: "Sep 6, 2025", details: "You reported this issue." }
    ],
    authorityFeedback: "The issue has been successfully resolved by the City Electric Board. See attached proof.",
  }
];

// --- HELPER COMPONENTS ---
const StatusTimeline = ({ timeline }) => (
    <div className="timeline">
        {timeline.map((item, index) => (
            <div key={index} className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                    <span className="timeline-status">{item.status}</span>
                    <span className="timeline-date">{item.date}</span>
                    <p className="timeline-details">{item.details}</p>
                </div>
            </div>
        ))}
    </div>
);

const IssueCard = ({ issue, isExpanded, onExpand }) => {
  return (
    <motion.div
      layout
      className={`issue-card-container ${issue.status.toLowerCase().replace(' ', '-')}`}
      onClick={() => onExpand(issue.id)}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 50, damping: 20 }}
    >
      <div className="card-bg-image" style={{ backgroundImage: `url(${issue.imageUrl})` }}></div>
      <div className="card-bg-overlay"></div>
      
      <motion.div className="card-content" layout="position">
        <div className="card-header">
            <span className="card-points">{issue.points} pts</span>
            <span className={`card-status`}>{issue.status}</span>
        </div>
        <div className="card-body">
            <h3>{issue.title}</h3>
            <p className="card-description-snippet">{issue.description}</p>
        </div>
        <div className="card-footer">
            <span className="card-timestamp">{issue.timestamp}</span>
            <motion.div className="card-chevron" animate={{ rotate: isExpanded ? 180 : 0 }}>
                <Icons.ChevronDown />
            </motion.div>
        </div>
      </motion.div>
        
      <AnimatePresence>
        {isExpanded && (
            <motion.div
                className="card-details"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
                <div className="details-section">
                    <h4>Status Progress</h4>
                    <StatusTimeline timeline={issue.timeline} />
                </div>
                <div className="details-section">
                    <h4>Authority Feedback</h4>
                    <p className="feedback-text">{issue.authorityFeedback}</p>
                </div>
                {issue.status === 'Resolved' && (
                    <div className="card-actions">
                        <button className="btn-confirm"><Icons.ThumbsUp size={16}/> Confirm</button>
                        <button className="btn-dispute"><Icons.AlertTriangle size={16}/> Dispute</button>
                        <button className="btn-share"><Icons.Share size={16}/> Share</button>
                    </div>
                )}
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- MAIN COMPONENT ---
export default function MyIssues() {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div className="my-issues-container">
      <div className="my-issues-header">
          <h1>My Issues</h1>
          <p>Track the progress of reports you've submitted.</p>
      </div>
      <div className="issues-list">
        {mockIssues.map((issue, index) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            isExpanded={expandedId === issue.id}
            onExpand={(id) => setExpandedId(expandedId === id ? null : id)}
          />
        ))}
      </div>
    </div>
  );
}