import { createContext, useContext, useState, useMemo, useCallback } from "react";
import { useDashboardData } from "../../hooks/dashboard/useDashboardData";
import { useAuth } from "../../hooks/auth/useAuth";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [period, setPeriod] = useState("daily");   // internal state, no URL
  const { user } = useAuth();
  const { data, loading, error, refetch } = useDashboardData(period);

  const changePeriod = useCallback((newPeriod) => {
    setPeriod(newPeriod);
  }, []);

  const value = useMemo(
    () => ({
      data,
      loading,        // only true on very first load, after that it stays false
      error,
      refetch,
      period,
      changePeriod,
      userRole: user?.role || null,
    }),
    [data, loading, error, refetch, period, changePeriod, user?.role]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return context;
}