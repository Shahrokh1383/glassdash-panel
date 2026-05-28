import React from "react";

const Avatar = ({ name, src, colorClass = "emerald" }) => {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "??";

  return (
    <div
      className={`user-avatar ${colorClass}`}
      style={{ position: "relative", overflow: "hidden" }}
    >
      {src ? (
        <img
          src={src}
          alt={name || "Avatar"}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "inherit",
          }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};

export default Avatar;