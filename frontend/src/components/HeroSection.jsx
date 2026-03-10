import React, { useEffect } from "react";
import "../styles/HeroSection.css";
import { FaMapMarkerAlt, FaBalanceScale, FaBrain, FaAward, FaBell } from "react-icons/fa";

function HeroSection() {
  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.2 }
    );
    revealElements.forEach((el) => observer.observe(el));
  }, []);

  return (
    <section className="hero">
      {/* Hero Header */}
      <div className="hero-header reveal">
        <h1 className="hero-title">CivicLink: Voice of the People</h1>
        <p className="hero-subtitle">
          A transparent, smart, and collaborative platform where citizens, NGOs,
          and authorities unite to solve civic issues effectively.
        </p>

        <div className="hero-cta">
          <button className="btn btn-primary">Explore Issues</button>
          <button className="btn btn-outline">Learn More</button>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <span className="stat-num">12K+</span>
            <span className="stat-label">Issues Reported</span>
          </div>
          <div className="stat">
            <span className="stat-num">9.5K</span>
            <span className="stat-label">Resolved</span>
          </div>
          <div className="stat">
            <span className="stat-num">2K+</span>
            <span className="stat-label">Active Citizens</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="features">
        <div className="feature-card reveal">
          <FaMapMarkerAlt className="feature-icon" />
          <div>
            <h3>Nearby & Verified Issues</h3>
            <p>
              Discover civic issues around your area in real time. Duplicate
              reports are avoided with AI suggestions. Verified by the community
              before reaching authorities, ensuring trust and accuracy.
            </p>
          </div>
        </div>

        <div className="feature-card reveal">
          <FaBalanceScale className="feature-icon" />
          <div>
            <h3>Dispute & Transparency</h3>
            <p>
              Every issue is tracked through a transparent lifecycle. Citizens
              can dispute wrongly closed cases within a fixed window, ensuring
              accountability and fair resolution.
            </p>
          </div>
        </div>

        <div className="feature-card reveal">
          <FaBrain className="feature-icon" />
          <div>
            <h3>AI Insights & Analysis</h3>
            <p>
              AI categorizes and prioritizes issues, detecting root causes like
              recurring potholes due to leaks—preventing wasteful repetitive
              fixes.
            </p>
          </div>
        </div>

        <div className="feature-card reveal">
          <FaAward className="feature-icon" />
          <div>
            <h3>Citizen Recognition</h3>
            <p>
              Active citizens are rewarded with badges, leaderboards, and
              “Citizen of the Month” recognition, boosting participation.
            </p>
          </div>
        </div>

        <div className="feature-card reveal">
          <FaBell className="feature-icon" />
          <div>
            <h3>Hyperlocal Alerts</h3>
            <p>
              Stay updated with smart notifications about outages, repairs, and
              civic updates specific to your neighborhood.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
