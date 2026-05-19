import React from "react";
import { useAuth } from "../../../hooks/auth/useAuth";

const TopHeader = ({ onMenuToggle }) => {
  const { user } = useAuth();

  const toggleTheme = () => {
    const html = document.documentElement;
    const current = html.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    document.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme: next } }));
  };

  return (
    <header className="top-header">
      <div className="header-left">
        <button className="sidebar-toggle" onClick={onMenuToggle}>
          <i className="fa-solid fa-bars" />
        </button>
        <div className="page-header">
          <h1 className="page-title">Dashboard Overview</h1>
        </div>
      </div>
      <div className="header-right">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass" />
          <input type="text" placeholder="Search anything..." />
        </div>
        <div className="header-actions">
          <button className="action-btn">
            <i className="fa-solid fa-bell" />
            <span className="notification-dot" />
          </button>
          <button className="action-btn" onClick={toggleTheme} id="themeToggle">
            <i className="fa-solid fa-sun" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopHeader;