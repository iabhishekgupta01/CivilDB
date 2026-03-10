// src/components/citizen/Gamification.jsx
import React from "react";

export default function Gamification() {
  const leaderboard = [
    { name: "Priya", points: 420 },
    { name: "Ravi", points: 365 },
    { name: "Sonal", points: 320 },
  ];
  const badges = ["Community Hero", "Verifier", "Rapid Reporter"];
  return (
    <div className="right-panel">
      <div className="card small">
        <h4>Your Reliability</h4>
        <div className="big-num">78</div>
        <p className="muted">Trust score based on verified reports & verifications</p>
      </div>

      <div className="card">
        <h4>Leaderboard</h4>
        <ol className="leader">
          {leaderboard.map((u, i) => <li key={i}><span>{u.name}</span><b>{u.points}</b></li>)}
        </ol>
      </div>

      <div className="card">
        <h4>Badges</h4>
        <div className="badges">
          {badges.map((b, i) => <span key={i} className="badge">{b}</span>)}
        </div>
      </div>

    </div>
  );
}

