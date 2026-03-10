import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/Gamificationss.css';

// --- INLINE SVG ICONS ---
const Icons = {
  Shield: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>,
  Award: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"></polyline></svg>,
  TrendingUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
};

// --- HELPER COMPONENTS ---
const StatCard = ({ label, value, icon }) => (
    <div className="stat-card">
        {icon}
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
    </div>
);

// --- MAIN GAMIFICATION COMPONENT ---
export default function Gamification() {
  const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);

  const personalStats = {
    reports: 28,
    verified: 62,
    resolved: 19,
  };

  const nextBadge = {
    name: "Streetlight Guardian",
    icon: "💡",
    progress: 3,
    goal: 5,
    description: "Get 5 electricity issues resolved",
  };
  
  const weeklyActivity = [true, false, true, true, false, true, true]; // Sun-Sat

  const listVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <motion.div 
        className="gamification-panel"
        variants={listVariants}
        initial="hidden"
        animate="visible"
    >
      {/* 1. INTERACTIVE RELIABILITY SCORE */}
      <motion.div
        variants={itemVariants}
        className="card reliability-card"
        onClick={() => setShowScoreBreakdown(!showScoreBreakdown)}
        layout
      >
        <motion.div layout className="reliability-header">
            <Icons.Shield />
            <h4>Your Reliability Score</h4>
        </motion.div>
        <motion.div layout className="reliability-score">82</motion.div>
        <AnimatePresence>
            {showScoreBreakdown && (
                <motion.div 
                    className="reliability-breakdown"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                >
                    <p>+120 from Verified Reports</p>
                    <p>+85 from Successful Resolutions</p>
                    <p className="negative">-23 from Disputed Reports</p>
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>

      {/* 2. PERSONAL IMPACT STATS */}
      <motion.div variants={itemVariants} className="card">
        <div className="personal-stats">
            <StatCard label="Reports Filed" value={personalStats.reports} icon={<Icons.TrendingUp/>}/>
            <StatCard label="Issues Verified" value={personalStats.verified} icon={<Icons.Check/>}/>
            <StatCard label="Resolutions" value={personalStats.resolved} icon={<Icons.Award/>}/>
        </div>
      </motion.div>

      {/* 3. NEXT BADGE PROGRESS */}
      <motion.div variants={itemVariants} className="card">
          <h4>Next Badge To Unlock</h4>
          <div className="next-badge">
              <div className="badge-icon">{nextBadge.icon}</div>
              <div className="badge-info">
                  <span className="badge-name">{nextBadge.name}</span>
                  <p className="badge-description">{nextBadge.description}</p>
                  <div className="progress-bar">
                      <motion.div 
                          className="progress-fill" 
                          initial={{ width: 0 }}
                          animate={{ width: `${(nextBadge.progress / nextBadge.goal) * 100}%`}}
                          transition={{ duration: 1, ease: 'easeOut' }}
                      />
                  </div>
                  <span className="progress-text">{nextBadge.progress} / {nextBadge.goal}</span>
              </div>
          </div>
      </motion.div>
      
      {/* 4. WEEKLY ACTIVITY STREAK */}
      <motion.div variants={itemVariants} className="card">
          <h4>Weekly Activity</h4>
          <div className="activity-tracker">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <div key={index} className={`day-cell ${weeklyActivity[index] ? 'active' : ''}`}>
                      {day}
                  </div>
              ))}
          </div>
      </motion.div>
    </motion.div>
  );
}