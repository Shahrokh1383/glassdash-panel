import React, { useState } from "react";
import { useSettingsData } from "../../hooks/settings/useSettingsData";
import ProfileTab from "../../components/settings/ProfileTab";
import SecurityTab from "../../components/settings/SecurityTab";
import GlassCard from "../../components/shared/cards/GlassCard";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const { loading } = useSettingsData();

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-emerald" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="row g-4">
      <div className="col-12 col-lg-3">
        <GlassCard className="settings-nav-card">
          <nav className="settings-nav">
            <button
              className={`settings-nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <i className="fa-solid fa-user" />
              <span>Profile</span>
            </button>
            <button
              className={`settings-nav-item ${activeTab === "security" ? "active" : ""}`}
              onClick={() => setActiveTab("security")}
            >
              <i className="fa-solid fa-shield-keyhole" />
              <span>Security</span>
            </button>
          </nav>
        </GlassCard>
      </div>

      <div className="col-12 col-lg-9">
        {activeTab === "profile" && <ProfileTab />}
        {activeTab === "security" && <SecurityTab />}
      </div>
    </div>
  );
};

export default SettingsPage;