import React from "react";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const tabs = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
];

const AnalyticsPeriodTabs = () => {
  const { range, changeRange } = useAnalytics();

  return (
    <div className="chart-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          className={`tab-btn ${range === tab.value ? "active" : ""}`}
          onClick={() => changeRange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default AnalyticsPeriodTabs;