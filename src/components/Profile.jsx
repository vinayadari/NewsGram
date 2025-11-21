import React, { useMemo } from "react";

export default function Profile({ likes = [], saved = [], articles = [], views = {} }) {
  const savedRows = useMemo(
    () => saved.map(id => articles.find(a => a._id === id)).filter(Boolean),
    [saved, articles]
  );

  const topSources = useMemo(() => {
    const counts = {};
    savedRows.forEach(r => {
      counts[r.source] = (counts[r.source] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [savedRows]);

  const favCategory = useMemo(() => {
    const counts = {};
    savedRows.forEach(r => {
      const c = r.cluster !== -1 ? `Topic #${r.cluster}` : "General";
      counts[c] = (counts[c] || 0) + 1;
    });
    const kv = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return kv.length ? kv[0][0] : "—";
  }, [savedRows]);

  const totalReadTime = useMemo(
    () => savedRows.reduce((a, c) => a + (c.read_time || 1), 0),
    [savedRows]
  );

  return (
    <div className="profile glass-card">
      <div className="profile-top">
        <div className="avatar-lg">U</div>
        <div>
          <h3>User</h3>
          <p className="muted">Personalized insights</p>
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat">
          <div className="num">{saved.length}</div>
          <div className="label">Saved</div>
        </div>
        <div className="stat">
          <div className="num">{likes.length}</div>
          <div className="label">Likes</div>
        </div>
        <div className="stat">
          <div className="num">{totalReadTime}m</div>
          <div className="label">Est. read time</div>
        </div>
      </div>

      <div className="profile-analytics">
        <h4>Top Sources</h4>
        {topSources.length === 0 ? (
          <p className="muted">Save articles to see top sources</p>
        ) : (
          <ul>
            {topSources.map(([s, c]) => (
              <li key={s}>
                {s} — {c}
              </li>
            ))}
          </ul>
        )}

        <h4>Top Category</h4>
        <p>{favCategory}</p>
      </div>

      <button className="btn" onClick={() => alert("Settings coming soon")}>
        ⚙️ Settings
      </button>
    </div>
  );
}
