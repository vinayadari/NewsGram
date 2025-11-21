import React from "react";
import NewsCard from "./NewsCard";

export default function Bookmarks({ savedIds = [], articles = [], onOpen, onUnsave }) {
  const savedRows = savedIds.map(id => articles.find(a => a._id === id)).filter(Boolean);
  return (
    <div>
      <h2>Saved Collections</h2>

      {savedRows.length === 0 ? (
        <div className="empty">
          <p>No saved articles yet — tap 🔖 on a card to save it.</p>
        </div>
      ) : (
        <div className="grid">
          {savedRows.map(a => (
            <NewsCard
              key={a._id}
              article={a}
              index={a._id}
              liked={false}
              saved={true}
              onOpen={() => onOpen(a._id)}
              onSave={() => onUnsave(a._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
