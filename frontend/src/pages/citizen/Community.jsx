import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/Community.css';

// --- INLINE SVG ICONS ---
const Icons = {
  MapPin: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>,
  TrendingUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  Users: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>,
};

// --- MOCK DATA ---
// const initialNearbyIssues = [
//   { id: 101, title: "Broken pavement on Vijay Nagar Square", category: "Roads", user: "Rohan V.", verifications: 4, timestamp: "3h ago", verified: false, imageUrl: 'data:image/jpeg;base64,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' },
//   { id: 102, title: "No water supply in Scheme 78", category: "Water Supply", user: "Priya S.", verifications: 8, timestamp: "8h ago", verified: true, imageUrl: 'https://images.unsplash.com/photo-1541103299092-4c205b38914b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600' },
//   { id: 103, title: "Streetlight flickering near AB Road", category: "Electricity", user: "Anonymous", verifications: 2, timestamp: "1d ago", verified: false, imageUrl: 'https://images.unsplash.com/photo-1620755938829-28723525b6a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600' },
// ];


const initialNearbyIssues = [
{ id: 101, title: "Broken pavement on Vijay Nagar Square", category: "Roads", user: "Rohan V.", verifications: 4, timestamp: "3h ago", verified: false, imageUrl: 'https://picsum.photos/seed/roadwork/600/400' },
  { id: 102, title: "No water supply in Scheme 78", category: "Water Supply", user: "Priya S.", verifications: 8, timestamp: "8h ago", verified: true, imageUrl: 'https://picsum.photos/seed/waterpipe/600/400' },
  { id: 103, title: "Streetlight flickering near AB Road", category: "Electricity", user: "Anonymous", verifications: 2, timestamp: "1d ago", verified: false, imageUrl: 'https://picsum.photos/seed/streetlight/600/400' },
];




const topCitizens = [
  { id: 1, name: "Priya Sharma", points: 1250, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200' },
  { id: 2, name: "Rohan Verma", points: 980, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200' },
  { id: 3, name: "Anjali Mehta", points: 850, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200' },
];

// --- HELPER COMPONENTS ---
const TabButton = ({ label, icon, active, onClick }) => (
    <button className={`tab-button ${active ? 'active' : ''}`} onClick={onClick}>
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
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
        <img src={issue.imageUrl} alt={issue.title} className="card-image" />
        <div className="card-content">
            <div className="card-header">
                <span className="card-category">{issue.category}</span>
                <span className="card-timestamp">{issue.timestamp}</span>
            </div>
            <h4>{issue.title}</h4>
            <p className="card-reporter">Reported by: <strong>{issue.user}</strong></p>
            <div className="card-footer">
                <div className="verifications">{issue.verifications} Verifications</div>
                <button className={`verify-btn ${issue.verified ? 'verified' : ''}`} onClick={() => onVerify(issue.id)} disabled={issue.verified}>
                    <Icons.Check/>
                    <span>{issue.verified ? 'Verified' : 'Verify'}</span>
                </button>
            </div>
        </div>
    </motion.div>
);

// --- MAIN COMMUNITY COMPONENT ---
export default function Community() {
  const [activeTab, setActiveTab] = useState('nearby');
  const [nearbyIssues, setNearbyIssues] = useState(initialNearbyIssues);

  const handleVerify = (id) => {
    setNearbyIssues(issues => issues.map(issue =>
      issue.id === id ? { ...issue, verified: true, verifications: issue.verifications + 1 } : issue
    ));
  };
  
  const trendingIssues = [...nearbyIssues].sort((a, b) => b.verifications - a.verifications);

  return (
    <div className="community-page">
      <div className="community-header">
        <h1>Community Hub</h1>
        <p>Discover and verify issues reported by citizens in your area.</p>
        <button className="btn-primary report-new-btn"><Icons.Plus/> Report New Issue</button>
      </div>

      <div className="community-tabs">
        <TabButton label="Nearby Issues" icon={<Icons.MapPin/>} active={activeTab === 'nearby'} onClick={() => setActiveTab('nearby')}/>
        <TabButton label="Trending" icon={<Icons.TrendingUp/>} active={activeTab === 'trending'} onClick={() => setActiveTab('trending')}/>
        <TabButton label="Top Citizens" icon={<Icons.Users/>} active={activeTab === 'users'} onClick={() => setActiveTab('users')}/>
      </div>

      <div className="community-content">
        <AnimatePresence mode="wait">
            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
            >
                {activeTab === 'nearby' && <div className="issue-list">{nearbyIssues.map(issue => <IssueCard key={issue.id} issue={issue} onVerify={handleVerify} />)}</div>}
                {activeTab === 'trending' && <div className="issue-list">{trendingIssues.map(issue => <IssueCard key={issue.id} issue={issue} onVerify={handleVerify} />)}</div>}
                {activeTab === 'users' && <div className="user-list">
                    {topCitizens.map((user, index) => (
                        <motion.div 
                            className="user-card"
                            key={user.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: index * 0.1 }}
                        >
                            <span className="user-rank">#{index + 1}</span>
                            <img src={user.avatar} alt={user.name} className="user-avatar" />
                            <div className="user-info">
                                <span className="user-name">{user.name}</span>
                                <span className="user-points">{user.points.toLocaleString()} pts</span>
                            </div>
                        </motion.div>
                    ))}
                </div>}
            </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}