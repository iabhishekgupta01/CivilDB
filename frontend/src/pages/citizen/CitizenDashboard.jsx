// src/components/citizen/CitizenDashboard.jsx
import React, { useState, useContext, useEffect } from "react";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav.jsx";
import Feed from "./Feed";
import Gamification from "./Gamification";
import { AuthContext } from "../../context/AuthContext";
import "../../styles/CitizenDashboard.css"; // Using the new CSS file
import Footer from "../../components/Footer.jsx";
import Navbar from "../../components/Navbar.jsx";
import Games from "./Games.jsx";
import { issueService } from "../../services/issueService";

// Helper hook for responsive design
const useWindowSize = () => {
  const [size, setSize] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const handleResize = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return size;
};

export default function CitizenDashboard() {
  const { user } = useContext(AuthContext);
  const [active, setActive] = useState("dashboard"); // dashboard | report | myissues | community
  const [width] = useWindowSize();
  const isMobile = width < 768;

  const [stats, setStats] = useState({
    reported: 0,
    resolved: 0,
    pending: 0,
    points: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await issueService.listIssues({ my: true, page: 1, limit: 100 });
        const items = data.items || [];
        const reported = items.length;
        const resolved = items.filter((item) => item.status === "resolved").length;
        const pending = items.filter((item) => !["resolved", "closed", "rejected"].includes(item.status)).length;

        const points = items.reduce((total, item) => {
          const supportPoints = (item.upvotesCount || 0) + (item.verificationsCount || 0) * 2;
          const resolvedBonus = item.status === "resolved" ? 10 : 0;
          return total + supportPoints + resolvedBonus;
        }, 0);

        setStats({ reported, resolved, pending, points });
      } catch (_err) {
        setStats({ reported: 0, resolved: 0, pending: 0, points: 0 });
      }
    };

    loadStats();
  }, []);

  const [posts, setPosts] = useState([
    {
      id: 1,
      title: "Large pothole near Park Ave",
      category: "Roads",
      status: "Pending",
      timestamp: "2 hours ago",
      upvotes: 15,
      location: "Oak Street & Park Ave",
    },
    {
      id: 2,
      title: "Streetlight not working on 5th",
      category: "Electricity",
      status: "Resolved",
      timestamp: "3 days ago",
      upvotes: 42,
      location: "5th Avenue",
    },
    {
        id: 3,
        title: "Overflowing trash bin",
        category: "Waste",
        status: "In Progress",
        timestamp: "1 day ago",
        upvotes: 23,
        location: "Central Market",
    }
  ]);

  const handleAddPost = (newPost) => setPosts((p) => [newPost, ...p]);

  return (
    <>
    <Navbar></Navbar>
    <div className="citizen-root">
      <div className="citizen-layout">
        {/* Conditionally render Sidebar or BottomNav */}
        {isMobile ? (
          <BottomNav active={active} setActive={setActive} />
        ) : (
          <Sidebar active={active} setActive={setActive} user={user} />
        )}

        <main className="citizen-main">
          {active === "dashboard" && (
            <section className="citizen-stats-strip">
              <article className="citizen-stat-card">
                <p>Reported</p>
                <h3>{stats.reported}</h3>
              </article>
              <article className="citizen-stat-card">
                <p>Resolved</p>
                <h3>{stats.resolved}</h3>
              </article>
              <article className="citizen-stat-card">
                <p>Pending</p>
                <h3>{stats.pending}</h3>
              </article>
              <article className="citizen-stat-card">
                <p>Points</p>
                <h3>{stats.points}</h3>
              </article>
            </section>
          )}

          {/* Main content is now rendered by the Feed component */}
          <Feed
            view={active}
            posts={posts}
            stats={stats}
            onAddPost={handleAddPost}
            setActive={setActive}
            user={user}
          />
        </main>

        {/* Gamification panel is hidden on mobile by CSS */}
        <aside className="citizen-right">
          {/* <Gamification user={user} stats={stats} /> */}
          <Games></Games>
        </aside>
      </div>
    </div>
    <Footer></Footer>
    </>
  );
}