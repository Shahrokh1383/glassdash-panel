import React from "react";
import GlassCard from "../shared/cards/GlassCard";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const AnalyticsTopPages = () => {
  const { data } = useAnalytics();
  const pages = data?.topPages;
  if (!pages || pages.length === 0) return null;

  return (
    <div className="col-12 col-lg-4">
      <GlassCard className="top-pages-card">
        <div className="card-header-custom">
          <div>
            <h3 className="card-title">Top Pages</h3>
            <p className="card-subtitle">Most visited pages</p>
          </div>
        </div>
        <div className="top-pages-scroll">
          <div className="top-pages-list">
            {pages.map((page, index) => (
              <div key={page.page_url} className="top-page-item">
                <div className={`page-rank rank-${index + 1}`}>{index + 1}</div>
                <div className="page-info">
                  <span className="page-url">{page.page_url}</span>
                  <span className="page-views">
                    {Number(page.count).toLocaleString()} views
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default AnalyticsTopPages;