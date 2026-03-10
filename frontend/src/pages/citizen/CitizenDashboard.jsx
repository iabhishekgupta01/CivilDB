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

  // Added dynamic stats for the dashboard
  const [stats, setStats] = useState({
    reported: 12,
    resolved: 8,
    pending: 4,
    points: 1250,
  });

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