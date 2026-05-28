import React from "react";
import { DashboardProvider } from "../../context/dashboard/DashboardContext";
import DashboardCards from "../../components/dashboard/DashboardCards";
import RevenueChartSection from "../../components/dashboard/RevenueChartSection";
import RecentActivity from "../../components/dashboard/RecentActivity";
import RecentTransactions from "../../components/dashboard/RecentTransactions";
import NewUsersList from "../../components/dashboard/NewUsersList";
import { useDashboard } from "../../context/dashboard/DashboardContext";

const DashboardContent = () => {
  const { loading, error } = useDashboard();

  // Only show this on the very first load (when there is no data at all)
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-emerald" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error)
    return (
      <div className="text-center py-5 text-danger">
        Failed to load dashboard data.
      </div>
    );

  return (
    <>
      <DashboardCards />
      <div className="row g-4 mb-4">
        <RevenueChartSection />
        <RecentActivity />
      </div>
      <div className="row g-4 mb-4">
        <RecentTransactions />
      </div>
      <div className="row g-4">
        <NewUsersList />
      </div>
    </>
  );
};

const DashboardPage = () => (
  <DashboardProvider>
    <DashboardContent />
  </DashboardProvider>
);

export default DashboardPage;