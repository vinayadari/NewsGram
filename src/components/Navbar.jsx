import React from "react";

export default function Navbar({ page, setPage, notif = [], savedCount = 0 }) {
  return (
    <nav className="nav glass">
      <div className="brand" onClick={() => setPage("feed")}>
        <div className="logo">📰</div>
        <div className="brand-text">
          <div className="app-name">NewsGram</div>
          <div className="tag">Swipe-style news</div>
        </div>
      </div>

      <div className="nav-actions">
        <button
          className={`navbtn ${page === "feed" ? "active" : ""}`}
          onClick={() => setPage("feed")}
        >
          Feed
        </button>
        <button
          className={`navbtn ${page === "explore" ? "active" : ""}`}
          onClick={() => setPage("explore")}
        >
          Explore
        </button>
        <button
          className={`navbtn ${page === "bookmarks" ? "active" : ""}`}
          onClick={() => setPage("bookmarks")}
        >
          Saved {savedCount > 0 && <span className="badge">{savedCount}</span>}
        </button>
        <button
          className={`navbtn ${page === "profile" ? "active" : ""}`}
          onClick={() => setPage("profile")}
        >
          Profile
        </button>
      </div>
    </nav>
  );
}
