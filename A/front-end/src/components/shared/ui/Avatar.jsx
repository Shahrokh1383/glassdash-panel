import React from "react";

const Avatar = ({ name, colorClass = "emerald" }) => {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "??";

  return (
    <div className={`user-avatar ${colorClass}`}>
      <span>{initials}</span>
    </div>
  );
};

export default Avatar;