import React from "react";
import ReportIssue from "./ReportIssue";
import MyIssues from "./MyIssues";
import Gamificationss from "./Gamificationss.jsx";
import Settings from "./Settings.jsx";
import Community from "./Community.jsx";
import NewIssueCard from "./NewIssueCard.jsx";

export default function Feed({ view, onAddPost, setActive }) {
  return (
    <div className="feed">
      {view === "report" && (
        <div className="composer-wrap">
          <ReportIssue onAddPost={onAddPost} onDone={() => setActive("dashboard")} />
        </div>
      )}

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
    </div>
  );
}
