import React from "react";
import { AnalyticsProvider, useAnalytics } from "../../context/analytics/AnalyticsContext";
import AnalyticsOverviewCards from "../../components/analytics/AnalyticsOverviewCards";
import AnalyticsTrafficSection from "../../components/analytics/AnalyticsTrafficSection";
import AnalyticsTopPages from "../../components/analytics/AnalyticsTopPages";
import AnalyticsDevicesChart from "../../components/analytics/AnalyticsDevicesChart";
import AnalyticsBrowsersList from "../../components/analytics/AnalyticsBrowsersList";
import AnalyticsCountriesList from "../../components/analytics/AnalyticsCountriesList";

const AnalyticsContent = () => {
  const { data, loading, isRefetching, error } = useAnalytics();

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-emerald" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return <div className="text-center py-5 text-danger">Failed to load analytics data.</div>;
  }

  return (
    <>
      {isRefetching && (
        <div className="analytics-global-loader">Updating data...</div>
      )}
      <AnalyticsOverviewCards />
      <div className="row g-4 mb-4">
        <AnalyticsTrafficSection />
        <AnalyticsTopPages />
      </div>
      <div className="row g-4">
        <AnalyticsDevicesChart />
        <AnalyticsBrowsersList />
        <AnalyticsCountriesList />
      </div>
    </>
  );
};

const AnalyticsPage = () => (
  <AnalyticsProvider>
    <AnalyticsContent />
  </AnalyticsProvider>
);

export default AnalyticsPage;