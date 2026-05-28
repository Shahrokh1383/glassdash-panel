import React from "react";
import StatCard from "../shared/cards/StatCard";

const UserStatsCards = ({ totalUsers = 0, activeNow = 0, newToday = 0, premiumUsers = 0 }) => {
  const cards = [
    {
      key: "total_users",
      label: "TOTAL USERS",
      iconClass: "fa-users",
      colorClass: "emerald",
      valueFormatter: (val) => Number(val).toLocaleString(),
      value: totalUsers,
      change: null,   // backend will provide trend later
    },
    {
      key: "active_now",
      label: "ACTIVE NOW",
      iconClass: "fa-clock",
      colorClass: "gold",
      valueFormatter: (val) => Number(val).toLocaleString(),
      value: activeNow,
      change: null,
    },
    {
      key: "new_today",
      label: "NEW TODAY",
      iconClass: "fa-user-plus",
      colorClass: "coral",
      valueFormatter: (val) => Number(val).toLocaleString(),
      value: newToday,
      change: null,
    },
    {
      key: "premium_users",
      label: "PREMIUM USERS",
      iconClass: "fa-star",
      colorClass: "success",
      valueFormatter: (val) => Number(val).toLocaleString(),
      value: premiumUsers,
      change: null,
    },
  ];

  return (
    <div className="row g-4 mb-4">
      {cards.map((card) =>
        card.value !== null && card.value !== undefined ? (
          <div key={card.key} className="col-12 col-sm-6 col-xl-3">
            <StatCard
              label={card.label}
              value={card.valueFormatter(card.value)}
              iconClass={card.iconClass}
              colorClass={card.colorClass}
              change={card.change}
            />
          </div>
        ) : null
      )}
    </div>
  );
};

export default UserStatsCards;