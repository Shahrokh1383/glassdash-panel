import React from "react";
import GlassCard from "./GlassCard";

const ChartCard = ({ title, subtitle, tabs, children }) => (
  <GlassCard className="chart-card">
    <div className="card-header-custom">
      <div>
        <h3 className="card-title">{title}</h3>
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
      {tabs && <div className="chart-tabs">{tabs}</div>}
    </div>
    <div className="chart-wrapper dashboard-chart-wrapper">{children}</div>
  </GlassCard>
);

export default ChartCard;