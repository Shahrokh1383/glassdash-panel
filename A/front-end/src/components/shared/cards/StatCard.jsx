import React from "react";
import TiltWrapper from "../effects/TiltWrapper";

const StatCard = ({ label, value, iconClass, colorClass, change }) => {
  const isPositive = change?.startsWith("+");
  const isNegative = change?.startsWith("-");
  const changeIcon = isPositive ? "fa-arrow-trend-up" : isNegative ? "fa-arrow-trend-down" : null;
  const changeClass = isPositive ? "positive" : isNegative ? "negative" : "";

  return (
    <TiltWrapper>
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        <div className={`stat-icon ${colorClass}`}>
          <i className={`fa-solid ${iconClass}`} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      {change && (
        <div className={`stat-change ${changeClass}`}>
          {changeIcon && <i className={`fa-solid ${changeIcon}`} />}
          <span>{change}</span>
        </div>
      )}
    </TiltWrapper>
  );
};

export default StatCard;