import { useState, useEffect, useCallback, useRef } from "react";
import dashboardService from "../../services/dashboard/dashboardService";
import { useToast } from "../../components/ui/Toast/ToastContext";

export function useDashboardData(period = "daily") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);   // only for first load
  const [error, setError] = useState(null);
  const { showToast } = useToast();   // destructure showToast
  const initialLoadDone = useRef(false);

  const fetchData = useCallback(async () => {
    if (!initialLoadDone.current) {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await dashboardService.getDashboardData(period);
      setData(response.data.data);
      initialLoadDone.current = true;
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to load dashboard data.";
      showToast("error", "Dashboard Error", message);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [period, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}