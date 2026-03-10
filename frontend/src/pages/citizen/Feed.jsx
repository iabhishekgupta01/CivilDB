// src/components/citizen/Feed.jsx
import React from "react";
import IssueCard from "./IssueCard";
import ReportIssue from "./ReportIssue";
import MyIssues from "./MyIssues";
import Gamificationss from "./Gamificationss.jsx";
import Settings from "./Settings.jsx";
import Community from "./Community.jsx";
import NewIssueCard from "./NewIssueCard.jsx";

export default function Feed({ view, posts, onAddPost, setActive }) {
  // view: dashboard | report | myissues | gamification | community
  // If view == report show composer top; if myissues filter posts by current user (sample)
  const displayed = view === "myissues" ? posts.filter(p => p.author === "me") : posts;

  return (
    <div className="feed">
      {view === "report" && (
        <div className="composer-wrap">
          <ReportIssue onAddPost={onAddPost} onDone={() => setActive("dashboard")} />
        </div>
      )}

      {/* {view === "myissues" && (
        <div className="composer-wrap">
           <MyIssues></MyIssues>
        </div>
      )} */}


      {view === "gamification" && (
        <div className="composer-wrap">
           <Gamificationss></Gamificationss>
        </div>
      )}

      {view === "settings" && (
        <div className="composer-wrap">
           <Settings></Settings>
        </div>
      )}


 {view === "community" && (
        <div className="composer-wrap">
           <Community></Community>
        </div>
      )}


      {/* {view === "dashboard" && (
        <div className="composer-wrap">
           {displayed.length === 0 && <div className="empty"></div>}
        {displayed.map((p) => (
          <IssueCard key={p.id} post={p} />
        ))}
        </div>
      )} */}

      {view === "dashboard" && (
        <div className="composer-wrap">
        
            <NewIssueCard></NewIssueCard>
         
    
        </div>
      )} 





{view === "myissues" && (
        <div className="composer-wrap">
           <MyIssues></MyIssues>
        </div>
      )}









      {/* <div className="feed-list">
        {displayed.length === 0 && <div className="empty"><MyIssues></MyIssues></div>}
        {displayed.map((p) => (
          <IssueCard key={p.id} post={p} />
        ))}
      </div> */}
    </div>
  );
}
