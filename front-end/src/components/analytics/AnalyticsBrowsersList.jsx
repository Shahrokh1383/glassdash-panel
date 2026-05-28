import React from "react";
import GlassCard from "../shared/cards/GlassCard";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const colorMap = {
  Chrome: "emerald",
  Safari: "gold",
  Firefox: "coral",
  Edge: "info",
};

const AnalyticsBrowsersList = () => {
  const { data } = useAnalytics();
  const browsers = data?.browsers;
  if (!browsers || browsers.length === 0) return null;

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <GlassCard className="browsers-card">
        <div className="card-header-custom">
          <div>
            <h3 className="card-title">Browsers</h3>
            <p className="card-subtitle">Traffic by browser</p>
          </div>
        </div>
        <div className="browsers-list">
          {browsers.map((b) => (
            <div key={b.browser} className="browser-item">
              <div className="browser-header">
                <span className="browser-name">{b.browser}</span>
                <span className="browser-percent">{b.percentage}%</span>
              </div>
              <div className="progress-bar-custom">
                <div
                  className={`progress-fill ${colorMap[b.browser] || "info"}`}
                  style={{ width: `${b.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default AnalyticsBrowsersList;