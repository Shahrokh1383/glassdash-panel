import { createContext, useContext, useState, useMemo, useCallback } from "react";
import { useAnalyticsData } from "../../hooks/analytics/useAnalyticsData";

const AnalyticsContext = createContext(null);

export function AnalyticsProvider({ children }) {
  const [range, setRange] = useState("30d");
  const { data, loading, isRefetching ,error, refetch } = useAnalyticsData(range);

  const changeRange = useCallback((newRange) => {
    setRange(newRange);
  }, []);

  const value = useMemo(
    () => ({
      data,
      loading,
      isRefetching,
      error,
      refetch,
      range,
      changeRange,
    }),
    [data, loading, error, refetch, range, changeRange]
  );

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error("useAnalytics must be used within AnalyticsProvider");
  }
  return context;
}