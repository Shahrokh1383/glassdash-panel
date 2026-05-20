import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/auth/useAuth";

// Helper: extract initials from user object
// Tries firstName+lastName, then splits name by space, finally fallback to first two chars
const getUserInitials = (user) => {
  if (!user) return "??";

  const { firstName, lastName, name } = user;

  if (firstName && lastName) {
    return (firstName[0] + lastName[0]).toUpperCase();
  }

  const fullName = name || firstName || lastName || "";
  const parts = fullName.trim().split(/\s+/);

  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // Single name – take first two characters (or one if short)
  return fullName.slice(0, 2).toUpperCase() || "NA";
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const sidebarClass = `sidebar${isOpen ? " active" : ""}`;

  const isActive = (path) => (location.pathname === path ? "active" : "");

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
              <li className={`nav-item ${isActive("/dashboard")}`}>
                <Link to="/dashboard" className="nav-link">
                  <i className="fa-solid fa-grid-2" />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("/dashboard/analytics")}`}>
                <Link to="/dashboard/analytics" className="nav-link">
                  <i className="fa-solid fa-chart-line" />
                  <span>Analytics</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("/dashboard/transactions")}`}>
                <Link to="/dashboard/transactions" className="nav-link">
                  <i className="fa-solid fa-receipt" />
                  <span>Transactions</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("/dashboard/users")}`}>
                <Link to="/dashboard/users" className="nav-link">
                  <i className="fa-solid fa-users" />
                  <span>Users</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("/dashboard/settings")}`}>
                <Link to="/dashboard/settings" className="nav-link">
                  <i className="fa-solid fa-gear" />
                  <span>Settings</span>
                </Link>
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
          {user ? (
            <div className="user-profile">
              <div className="user-avatar">{getUserInitials(user)}</div>
              <div className="user-info">
                <span className="user-name">
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.name || user.firstName || user.lastName || "Unknown"}
                </span>
                <span className="user-role">{user.role || "User"}</span>
              </div>
            </div>
          ) : (
            <div className="user-profile">
              <div className="user-avatar">??</div>
              <div className="user-info">
                <span className="user-name">Not logged in</span>
                <span className="user-role">–</span>
              </div>
            </div>
          )}
        </div>
      </aside>
      {isOpen && <div className="sidebar-overlay active" onClick={onClose} />}
    </>
  );
};

export default Sidebar;