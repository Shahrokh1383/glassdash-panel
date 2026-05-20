import React from "react";
import GlassCard from "../shared/cards/GlassCard";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const dotColors = ["emerald", "gold", "coral", "info"];

const AnalyticsCountriesList = () => {
  const { data } = useAnalytics();
  const countries = data?.countries;
  if (!countries || countries.length === 0) return null;

  return (
    <div className="col-12 col-lg-4">
      <GlassCard className="countries-card">
        <div className="card-header-custom">
          <div>
            <h3 className="card-title">Countries</h3>
            <p className="card-subtitle">Top traffic sources</p>
          </div>
        </div>
        <div className="countries-list">
          {countries.map((c, idx) => (
            <div key={c.country} className="country-item">
              <div className="country-header">
                <div className="country-name">
                  <span
                    className={`country-dot ${dotColors[idx % dotColors.length]}`}
                  ></span>
                  <span>{c.country}</span>
                </div>
                <span className="country-percent">{c.percentage}%</span>
              </div>
              <div className="progress-bar-custom">
                <div
                  className={`progress-fill ${dotColors[idx % dotColors.length]}`}
                  style={{ width: `${c.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default AnalyticsCountriesList;