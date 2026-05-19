import React from "react";
import GlassCard from "./GlassCard";

const TableCard = ({ title, subtitle, actions, children }) => (
  <GlassCard className="table-card">
    <div className="card-header-custom">
      <div>
        <h3 className="card-title">{title}</h3>
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="table-actions">{actions}</div>}
    </div>
    <div className="table-wrapper">{children}</div>
  </GlassCard>
);

export default TableCard;