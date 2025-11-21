import React, { useState } from "react";
import NewsCard from "./NewsCard";

export default function Explore({
  articles,
  query,
  setQuery,
  filters,
  setFilters,
  sources,
  categories,
  openArticle,
  visibleCount,
  setVisibleCount,
}) {
  const [localLimit, setLocalLimit] = useState(12);

  function loadMore() {
    setLocalLimit(l => l + 12);
    setVisibleCount && setVisibleCount(prev => Math.max(prev, localLimit + 12));
  }

  return (
    <div>
      <div className="explore-header">
        <input
          className="search"
          placeholder="Search headlines, keywords, sources..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="filters">
          <select
            value={filters.category}
            onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
          >
            {categories.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.source}
            onChange={e => setFilters(f => ({ ...f, source: e.target.value }))}
          >
            {sources.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <label className="chip">
            <input
              type="checkbox"
              checked={filters.trendingOnly}
              onChange={e => setFilters(f => ({ ...f, trendingOnly: e.target.checked }))}
            />{" "}
            Trending only
          </label>
        </div>
      </div>

      <div className="grid">
        {articles.slice(0, localLimit).map(a => (
          <NewsCard
            key={a._id}
            article={a}
            index={a._id}
            liked={false}
            saved={false}
            onOpen={() => openArticle(a._id)}
          />
        ))}
      </div>

      {localLimit < articles.length && (
        <div className="loadmore-wrap">
          <button className="loadmore" onClick={loadMore}>
            Show more
          </button>
        </div>
      )}
    </div>
  );
}
