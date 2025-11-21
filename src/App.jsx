import React, { useEffect, useState, useMemo } from "react";
import Navbar from "./components/Navbar";
import NewsCard from "./components/NewsCard";
import ArticleView from "./components/ArticleView";
import Explore from "./components/Explore";
import Bookmarks from "./components/Bookmarks";
import Profile from "./components/Profile";

/* ---------- Helpers ---------- */

function parseTSV(tsvText) {
  const lines = tsvText
    .trim()
    .split("\n")
    .filter(l => l.trim() !== "");
  if (lines.length === 0) return [];
  const headers = lines[0].split("\t");
  const rows = lines.slice(1).map(line => {
    // split into at most headers.length pieces to preserve tabs inside text
    const parts = line.split("\t");
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = parts[i] ?? "";
    });
    // normalize fields
    obj.date = obj.date ? new Date(obj.date) : null;
    obj.cluster = obj.cluster === "" ? -1 : Number(obj.cluster);
    return obj;
  });
  return rows;
}

function computeReadTime(text) {
  if (!text) return 1;
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.round(words / 200)); // 200 wpm
}

function simpleSentiment(text) {
  if (!text) return "Neutral";
  const txt = text.toLowerCase();
  const pos = ["good", "great", "won", "win", "positive", "success", "happy", "protect", "approve"];
  const neg = [
    "crash",
    "kill",
    "dies",
    "accused",
    "lawsuit",
    "decline",
    "drop",
    "loss",
    "angry",
    "bad",
    "criticize",
    "accuse",
  ];
  let score = 0;
  pos.forEach(w => {
    if (txt.includes(w)) score++;
  });
  neg.forEach(w => {
    if (txt.includes(w)) score--;
  });
  if (score > 0) return "Positive";
  if (score < 0) return "Negative";
  return "Neutral";
}

/* ---------- App ---------- */

export default function App() {
  const [page, setPage] = useState("feed"); // feed, explore, bookmarks, profile
  const [articles, setArticles] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    category: "All",
    source: "All",
    dateFrom: "",
    dateTo: "",
    trendingOnly: false,
  });
  const [visibleCount, setVisibleCount] = useState(8); // for load-more / infinite feel
  const [notifications] = useState([
    "⚡ Breaking: Anthropic to pay $1.5B settlement",
    "🔔 3 saved articles updated since yesterday",
    "📈 Trending: Trump tariffs cause economic dip",
  ]);

  // persistence: likes/saved/views
  const [likes, setLikes] = useState(() => JSON.parse(localStorage.getItem("ng_likes") || "[]"));
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("ng_saved") || "[]"));
  const [views, setViews] = useState(() => JSON.parse(localStorage.getItem("ng_views") || "{}"));

  useEffect(() => {
    localStorage.setItem("ng_likes", JSON.stringify(likes));
  }, [likes]);

  useEffect(() => {
    localStorage.setItem("ng_saved", JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    localStorage.setItem("ng_views", JSON.stringify(views));
  }, [views]);

  useEffect(() => {
    fetch("/data-news-clustered.tsv")
      .then(r => r.text())
      .then(txt => {
        const parsed = parseTSV(txt).map((row, i) => ({
          ...row,
          _id: i,
          read_time: computeReadTime(row.text || row.description),
          sentiment: simpleSentiment(row.text || row.description),
          views: Math.max(
            (row.views && Number(row.views)) || 0,
            Math.floor(Math.random() * 6000) + 500
          ), // fallback random
        }));
        setArticles(parsed);
      })
      .catch(err => {
        console.error("TSV load error:", err);
        setArticles([]);
      });
  }, []);

  // Derived lists & analytics
  const avgViews = useMemo(() => {
    if (!articles.length) return 0;
    const s = articles.reduce((a, c) => a + (c.views || 0), 0);
    return Math.round(s / articles.length);
  }, [articles]);

  // Apply search + filters
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter(a => {
      if (filters.trendingOnly && !(a.views > avgViews * 1.5)) return false;
      if (filters.category !== "All") {
        const cat =
          a.cluster !== -1 ? `Topic #${a.cluster}` : getCategoryFromText(a.text || a.description);
        if (cat !== filters.category) return false;
      }
      if (filters.source !== "All" && a.source !== filters.source) return false;
      if (filters.dateFrom) {
        const df = new Date(filters.dateFrom);
        if (!a.date || a.date < df) return false;
      }
      if (filters.dateTo) {
        const dt = new Date(filters.dateTo);
        if (!a.date || a.date > dt) return false;
      }
      if (!q) return true;
      return (
        (a.headline && a.headline.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q)) ||
        (a.text && a.text.toLowerCase().includes(q)) ||
        (a.source && a.source.toLowerCase().includes(q))
      );
    });
  }, [articles, query, filters, avgViews]);

  function getCategoryFromText(text) {
    if (!text) return "General";
    const t = text.toLowerCase();
    if (t.includes("sport") || t.includes("nba") || t.includes("rugby") || t.includes("fiji"))
      return "Sports";
    if (t.includes("trump") || t.includes("senate") || t.includes("mayor")) return "Politics";
    if (
      t.includes("ai") ||
      t.includes("anthropic") ||
      t.includes("technology") ||
      t.includes("tech")
    )
      return "Tech";
    if (
      t.includes("police") ||
      t.includes("crime") ||
      t.includes("charged") ||
      t.includes("accused")
    )
      return "Crime";
    return "General";
  }

  function toggleLike(id) {
    setLikes(prev => {
      const exists = prev.includes(id);
      return exists ? prev.filter(x => x !== id) : [...prev, id];
    });
  }

  function toggleSave(id) {
    setSaved(prev => {
      const exists = prev.includes(id);
      return exists ? prev.filter(x => x !== id) : [...prev, id];
    });
  }

  function openArticle(id) {
    // increment views
    setViews(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setSelectedIndex(id);
  }

  function loadMore() {
    setVisibleCount(v => v + 8);
  }

  // For UI dropdowns
  const allSources = useMemo(() => {
    const s = Array.from(new Set(articles.map(a => a.source).filter(Boolean)));
    s.sort();
    return ["All", ...s];
  }, [articles]);

  const allCategories = useMemo(() => {
    const cats = new Set();
    articles.forEach(a => {
      const c =
        a.cluster !== -1 ? `Topic #${a.cluster}` : getCategoryFromText(a.text || a.description);
      cats.add(c);
    });
    return ["All", ...Array.from(cats)];
  }, [articles]);

  /* ---------- Render ---------- */
  return (
    <div className="app-root">
      <Navbar page={page} setPage={setPage} notif={notifications} savedCount={saved.length} />

      <main className="main-container">
        {/* Left column: content */}
        <section className="content-area">
          {selectedIndex !== null ? (
            <ArticleView
              article={articles.find(a => a._id === selectedIndex)}
              onClose={() => setSelectedIndex(null)}
              onSave={() => toggleSave(selectedIndex)}
              onShare={() => navigator.clipboard?.writeText(window.location.href)}
              readTime={(articles.find(a => a._id === selectedIndex) || {}).read_time || 1}
            />
          ) : page === "feed" ? (
            <>
              <div className="feed-header">
                <h2>For you</h2>
                <div className="feed-controls">
                  <input
                    className="search"
                    placeholder="Search headlines, sources..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid">
                {filtered.slice(0, visibleCount).map(a => (
                  <NewsCard
                    key={a._id}
                    article={a}
                    index={a._id}
                    liked={likes.includes(a._id)}
                    saved={saved.includes(a._id)}
                    views={views[a._id] || a.views || 0}
                    onLike={() => toggleLike(a._id)}
                    onSave={() => toggleSave(a._id)}
                    onOpen={() => openArticle(a._id)}
                    trending={a.views > avgViews * 1.5}
                  />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="loadmore-wrap">
                  <button className="loadmore" onClick={loadMore}>
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : page === "explore" ? (
            <Explore
              articles={filtered}
              query={query}
              setQuery={setQuery}
              filters={filters}
              setFilters={setFilters}
              sources={allSources}
              categories={allCategories}
              openArticle={openArticle}
              visibleCount={visibleCount}
              setVisibleCount={setVisibleCount}
            />
          ) : page === "bookmarks" ? (
            <Bookmarks
              savedIds={saved}
              articles={articles}
              onOpen={openArticle}
              onUnsave={toggleSave}
            />
          ) : page === "profile" ? (
            <Profile likes={likes} saved={saved} articles={articles} views={views} />
          ) : null}
        </section>

        {/* Right column: sidebar analytics & notifications */}
        <aside className="side-area">
          <div className="panel glass">
            <h4>Notifications</h4>
            <ul className="notif-list">
              {notifications.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>

          <div className="panel glass">
            <h4>Quick Analytics</h4>
            <p>
              Avg views: <strong>{avgViews}</strong>
            </p>
            <p>
              Saved: <strong>{saved.length}</strong>
            </p>
            <p>
              Likes given: <strong>{likes.length}</strong>
            </p>
            <p>
              Articles: <strong>{articles.length}</strong>
            </p>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <div>NewsGram — bite-sized news feed</div>
        <div>Built with your TSV • Local only</div>
      </footer>
    </div>
  );
}
