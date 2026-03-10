// src/components/citizen/IssueCard.jsx
import React, { useState, useEffect, useRef } from "react";
import "../../styles/IssueCard.css";

export default function IssueCard({ post }) {
  const [liked, setLiked] = useState(false);
  const ref = useRef();

  // reveal on scroll with IntersectionObserver
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) el.classList.add("inview");
      });
    }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <article ref={ref} className="issue-card">
      <header className="issue-top">
        <div className="issue-meta">
          <div className="issue-category">{post.category}</div>
          <div className="issue-time muted">{post.timestamp}</div>
        </div>
        <div className={`issue-status ${post.status.toLowerCase()}`}>{post.status}</div>
      </header>

      <div className="issue-content">
        <h3 className="issue-title">{post.title}</h3>
        <p className="issue-desc">{post.description}</p>
        {post.image ? (
          <img className="issue-img" src={post.image} alt={post.title} />
        ) : null}
      </div>

      <footer className="issue-actions">
        <div className="left">
          <button className={`icon-btn ${liked ? "liked" : ""}`} onClick={() => setLiked(!liked)}>
            {liked ? "💙" : "🤍"} {post.likes + (liked ? 1 : 0)}
          </button>
        </div>
        <div className="right">
          <button className="link-btn">View Details</button>
        </div>
      </footer>
    </article>
  );
}
