import React from "react";
import { useDashboard } from "../../../context/dashboard/DashboardContext";

const PeriodTabs = () => {
  const { period, changePeriod } = useDashboard();

  const handleClick = (value) => {
    if (value !== period) {
      changePeriod(value);
    }
  };

  const tabs = [
    { label: "Monthly", value: "monthly" },
    { label: "Weekly", value: "weekly" },
    { label: "Daily", value: "daily" },
  ];

  return (
    <div className="chart-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          className={`tab-btn ${period === tab.value ? "active" : ""}`}
          onClick={() => handleClick(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default PeriodTabs;