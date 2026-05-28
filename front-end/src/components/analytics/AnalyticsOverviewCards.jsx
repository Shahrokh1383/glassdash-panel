import React from "react";
import StatCard from "../shared/cards/StatCard";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const AnalyticsOverviewCards = () => {
  const { data } = useAnalytics();
  const overview = data?.overview;
  if (!overview) return null;

  // Helper to format average session duration nicely
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const cardsData = [
    {
      key: "page_views",
      label: "PAGE VIEWS",
      iconClass: "fa-eye",
      colorClass: "emerald",
      value: overview.page_views?.toLocaleString(),
    },
    {
      key: "unique_visitors",
      label: "UNIQUE VISITORS",
      iconClass: "fa-user",
      colorClass: "gold",
      value: overview.unique_visitors?.toLocaleString(),
    },
    {
      key: "bounce_rate",
      label: "BOUNCE RATE",
      iconClass: "fa-chart-line-up",
      colorClass: "coral",
      value: `${Number(overview.bounce_rate).toFixed(2)}%`,
    },
    {
      key: "avg_session_duration",
      label: "AVG. SESSION",
      iconClass: "fa-clock",
      colorClass: "success",
      value: formatDuration(overview.avg_session_duration),
    },
  ];

  return (
    <div className="row g-4 mb-4">
      {cardsData.map((card) => (
        <div key={card.key} className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label={card.label}
            value={card.value}
            iconClass={card.iconClass}
            colorClass={card.colorClass}
          />
        </div>
      ))}
    </div>
  );
};

export default AnalyticsOverviewCards;