import React from "react";

const StatusBadge = ({ status }) => {
  const statusClass = status?.toLowerCase() || "";
  return (
    <span className={`status-badge ${statusClass}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

export default StatusBadge;