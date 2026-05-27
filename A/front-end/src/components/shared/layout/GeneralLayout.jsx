import React, { useState, useCallback } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";
import { useDocumentTitle } from "../../../hooks/auth/useDocumentTitle";
import BackgroundOrbs from "../effects/BackgroundOrbs";
import { useAdminTracking } from "../../../hooks/tracking/useAdminTracking";
import { SearchProvider } from "../../../context/search/SearchContext";

const GeneralLayout = () => {
  useAdminTracking() // enables automatic tracking for all admin pages
  useDocumentTitle(); // resets title to default (GlassDash Admin-Panel)

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
  <SearchProvider>
    <BackgroundOrbs />
    <div className="dashboard-wrapper">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <main className="main-content">
        <TopHeader onMenuToggle={toggleSidebar} />
        <div className="dashboard-content">
          <Outlet />
          <footer className="dashboard-footer">
            <p>Copyright © 2026 Your Company. Designed by <a href="https://github.com/Shahrokh1383">Shahrokh1383</a></p>
          </footer>
        </div>
      </main>
    </div>
  </SearchProvider>
  );
};

export default GeneralLayout;