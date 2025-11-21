import React from "react";

export default function ArticleView({ article, onClose, onSave, onShare, readTime = 1 }) {
  if (!article) return null;
  const dateStr = article.date ? new Date(article.date).toLocaleString() : "";

  return (
    <div className="article-view glass-card">
      <div className="av-top">
        <button className="close-btn" onClick={onClose}>
          ✕
        </button>
        <div className="av-meta">
          <div className="source">{article.source}</div>
          <div className="date">
            {dateStr} • {readTime} min read
          </div>
        </div>
      </div>

      <h2 className="av-title">{article.headline}</h2>

      <img
        className="av-thumb"
        src={`https://picsum.photos/seed/av${article._id}/1200/520`}
        alt="banner"
      />

      <div className="av-text">{article.text || article.description}</div>

      <div className="av-actions">
        <button className="btn" onClick={onSave}>
          🔖 Save
        </button>
        <a className="btn" href={article.url} target="_blank" rel="noreferrer">
          Read Full Article →
        </a>
        <button className="btn" onClick={onShare}>
          Share
        </button>
      </div>
    </div>
  );
}
