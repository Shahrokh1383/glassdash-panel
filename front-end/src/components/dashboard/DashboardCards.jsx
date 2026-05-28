import React from "react";
import StatCard from "../shared/cards/StatCard";
import { useDashboard } from "../../context/dashboard/DashboardContext";

const DashboardCards = () => {
  const { data } = useDashboard();
  const cardsData = [
    {
      key: "total_revenue",
      label: "TOTAL REVENUE",
      iconClass: "fa-dollar-sign",
      colorClass: "emerald",
      valueFormatter: (val) => `$${Number(val).toLocaleString()}`,
    },
    {
      key: "active_users",
      label: "ACTIVE USERS",
      iconClass: "fa-users",
      colorClass: "gold",
      valueFormatter: (val) => Number(val).toLocaleString(),
    },
    {
      key: "total_orders",
      label: "TOTAL ORDERS",
      iconClass: "fa-cart-shopping",
      colorClass: "coral",
      valueFormatter: (val) => Number(val).toLocaleString(),
    },
    {
      key: "conversion_rate",
      label: "CONVERSION RATE",
      iconClass: "fa-bolt",
      colorClass: "success",
      valueFormatter: (val) => `${Number(val).toFixed(2)}%`,
    },
  ];

  return (
    <div className="row g-4 mb-4">
      {cardsData.map((card) => {
        const value = data?.cards?.[card.key];
        if (value === null || value === undefined) return null;
        return (
          <div key={card.key} className="col-12 col-sm-6 col-xl-3">
            <StatCard
              label={card.label}
              value={card.valueFormatter(value)}
              iconClass={card.iconClass}
              colorClass={card.colorClass}
              // change prop can be added if backend provides it
            />
          </div>
        );
      })}
    </div>
  );
};

export default DashboardCards;