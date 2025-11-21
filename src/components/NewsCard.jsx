import React from "react";

export default function NewsCard({
  article,
  index,
  liked,
  saved,
  views = 0,
  onLike,
  onSave,
  onOpen,
  trending = false,
}) {
  const thumb = article.url
    ? `https://picsum.photos/seed/${index}/800/420`
    : `https://picsum.photos/seed/${index}/800/420`;
  const short =
    (article.description || article.text || "").slice(0, 160) +
    ((article.description || article.text || "").length > 160 ? "..." : "");
  const dateStr = article.date ? new Date(article.date).toLocaleDateString() : "";

  const category = article.cluster !== -1 ? `Topic #${article.cluster}` : "General";

  return (
    <article className={`card glass-card`}>
      <div className="card-top" onClick={onOpen}>
        <img className="thumb" src={thumb} alt="thumb" />
      </div>

      <div className="card-body">
        <div className="card-meta">
          <div className="source">{article.source}</div>
          <div className="date">{dateStr}</div>
        </div>

        <h3 className="headline" onClick={onOpen}>
          {article.headline}
        </h3>
        <p className="desc">{short}</p>

        <div className="card-bottom">
          <div className="left">
            <button className={`icon-btn ${liked ? "active" : ""}`} onClick={onLike}>
              {liked ? "❤️" : "🤍"}
            </button>
            <button className="icon-btn" onClick={() => alert("Comments not implemented")}>
              💬
            </button>
            <button
              className="icon-btn"
              onClick={() => {
                navigator.clipboard?.writeText(article.url);
                alert("Link copied");
              }}
            >
              🔗
            </button>
            <button className={`icon-btn ${saved ? "saved" : ""}`} onClick={onSave}>
              {saved ? "🔖" : "🏷️"}
            </button>
          </div>

          <div className="right">
            <div className="views">👁 {views}</div>
            {trending && <div className="trending">🔥 Trending</div>}
          </div>
        </div>

        <div className="card-tags">
          <span className="tag">{category}</span>
          <span className="tag small">⏱ {article.read_time}m</span>
          <span className="tag small">{article.sentiment}</span>
        </div>
      </div>
    </article>
  );
}
