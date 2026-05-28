import React from "react";
import GlassCard from "./GlassCard";

const ActivityCard = ({ title, subtitle, children }) => (
  <GlassCard className="activity-card">
    <div className="card-header-custom">
      <div>
        <h3 className="card-title">{title}</h3>
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
    </div>
    <div className="activity-list">{children}</div>
  </GlassCard>
);

export default ActivityCard;