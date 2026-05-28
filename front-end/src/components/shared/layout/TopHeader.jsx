import React from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/auth/useAuth";
import SearchBar from "../ui/SearchBar";
import { useSearch } from "../../../context/search/SearchContext";

const PAGE_TITLES = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/analytics": "Analytics",
  "/dashboard/transactions": "Transactions",
  "/dashboard/users": "Users",
  "/dashboard/settings": "Settings",
};

const TopHeader = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const location = useLocation();
  const currentTitle = PAGE_TITLES[location.pathname] ?? "Dashboard Overview";

  const { searchConfig } = useSearch();   // { onSearch, placeholder }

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
          <h1 className="page-title">{currentTitle}</h1>
        </div>
      </div>
      <div className="header-right">
        {/* Show the debounced search bar only when a page provides a search handler */}
        {searchConfig.onSearch && (
          <SearchBar
            placeholder={searchConfig.placeholder}
            onSearch={searchConfig.onSearch}
          />
        )}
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