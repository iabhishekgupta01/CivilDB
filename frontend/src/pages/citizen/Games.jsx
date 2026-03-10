import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, animate } from 'framer-motion';
import './Games.css';

// --- INLINE SVG ICONS ---
const Icons = {
  Shield: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>,
  Award: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"></polyline></svg>,
  TrendingUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
};

// --- HELPER COMPONENTS ---
const AnimatedStat = ({ to, icon, label }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    useEffect(() => {
        if (isInView) {
            const node = ref.current;
            const controls = animate(0, to, {
                duration: 1.5,
                ease: "easeOut",
                onUpdate(value) {
                    node.textContent = Math.round(value).toLocaleString();
                }
            });
            return () => controls.stop();
        }
    }, [isInView, to]);

    return (
        <div className="stat-card">
            {icon}
            <span ref={ref} className="stat-value">0</span>
            <span className="stat-label">{label}</span>
        </div>
    );
};

// --- MAIN GAMIFICATION COMPONENT ---
export default function Gamification() {
  const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);

  const personalStats = { reports: 28, verified: 62, resolved: 19 };
  const nextBadge = { name: "Streetlight Guardian", icon: "💡", progress: 3, goal: 5, description: "Get 5 electricity issues resolved" };
  const weeklyActivity = [true, false, true, true, false, true, true]; // Sun-Sat

  const listVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } },
  };

  return (
    <motion.div 
        className="gamification-panel"
        variants={listVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
    >
      <motion.div variants={itemVariants} className="card reliability-card" onClick={() => setShowScoreBreakdown(!showScoreBreakdown)} layout>
        <motion.div layout className="reliability-header"><Icons.Shield /><h4>Your Reliability Score</h4></motion.div>
        <motion.div layout className="reliability-score">82</motion.div>
        <AnimatePresence>
            {showScoreBreakdown && (
                <motion.div className="reliability-breakdown" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <p>+120 from Verified Reports</p><p>+85 from Successful Resolutions</p><p className="negative">-23 from Disputed Reports</p>
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>

      <motion.div variants={itemVariants} className="card">
        <div className="personal-stats">
            <AnimatedStat label="Reports Filed" to={personalStats.reports} icon={<Icons.TrendingUp/>}/>
            <AnimatedStat label="Issues Verified" to={personalStats.verified} icon={<Icons.Check/>}/>
            <AnimatedStat label="Resolutions" to={personalStats.resolved} icon={<Icons.Award/>}/>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="card">
          <h4>Next Badge To Unlock</h4>
          <div className="next-badge">
              <div className="badge-icon">{nextBadge.icon}</div>
              <div className="badge-info">
                  <span className="badge-name">{nextBadge.name}</span>
                  <p className="badge-description">{nextBadge.description}</p>
                  <div className="progress-bar"><motion.div className="progress-fill" initial={{ width: 0 }} whileInView={{ width: `${(nextBadge.progress / nextBadge.goal) * 100}%`}} viewport={{ once: true }} transition={{ duration: 1, ease: 'easeOut' }}/></div>
                  <span className="progress-text">{nextBadge.progress} / {nextBadge.goal}</span>
              </div>
          </div>
      </motion.div>
      
      <motion.div variants={itemVariants} className="card">
          <h4>Weekly Activity</h4>
          <div className="activity-tracker">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <motion.div 
                    key={index} 
                    className={`day-cell ${weeklyActivity[index] ? 'active' : ''}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                      {day}
                  </motion.div>
              ))}
          </div>
      </motion.div>
    </motion.div>
  );
}