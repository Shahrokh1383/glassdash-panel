import React from "react";
import { useAuth } from "../../../hooks/auth/useAuth";

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const sidebarClass = `sidebar${isOpen ? " active" : ""}`;

  return (
    <>
      <aside className={sidebarClass} id="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">G</div>
            <span className="logo-text">GlassDash</span>
          </div>
          <button className="sidebar-close d-lg-none" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-label">MAIN MENU</span>
            <ul className="nav-list">
              <li className="nav-item active">
                <a href="/dashboard" className="nav-link">
                  <i className="fa-solid fa-grid-2" />
                  <span>Dashboard</span>
                </a>
              </li>
              <li className="nav-item">
                <a href="/analytics" className="nav-link">
                  <i className="fa-solid fa-chart-line" />
                  <span>Analytics</span>
                </a>
              </li>
              <li className="nav-item">
                <a href="/transactions" className="nav-link">
                  <i className="fa-solid fa-receipt" />
                  <span>Transactions</span>
                </a>
              </li>
              <li className="nav-item">
                <a href="/users" className="nav-link">
                  <i className="fa-solid fa-users" />
                  <span>Users</span>
                </a>
              </li>
              <li className="nav-item">
                <a href="/settings" className="nav-link">
                  <i className="fa-solid fa-gear" />
                  <span>Settings</span>
                </a>
              </li>
            </ul>
          </div>
          <div className="nav-section">
            <span className="nav-label">ACCOUNT</span>
            <ul className="nav-list">
              <li className="nav-item">
                <button onClick={logout} className="nav-link">
                  <i className="fa-solid fa-right-from-bracket" />
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar emerald">
              {user?.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "U"}
            </div>
            <div className="user-info">
              <span className="user-name">{user?.name || "User"}</span>
              <span className="user-role">{user?.role || "Role"}</span>
            </div>
            <i className="fa-solid fa-chevron-down" />
          </div>
        </div>
      </aside>
      {isOpen && (
        <div className="sidebar-overlay active" onClick={onClose} />
      )}
    </>
  );
};

export default Sidebar;