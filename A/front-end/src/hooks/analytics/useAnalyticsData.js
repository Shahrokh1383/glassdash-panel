import { useState, useEffect, useCallback, useRef } from "react";
import analyticsService from "../../services/analytics/analyticsService";
import { getCachedAnalytics, setCachedAnalytics } from "../../services/analytics/analyticsCache";
import { useToast } from "../../components/ui/Toast/ToastContext";

export function useAnalyticsData(range = "30d") {
  const [data, setData] = useState(() => getCachedAnalytics(range) || null);
  const [loading, setLoading] = useState(!data);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useToast();
  const previousRange = useRef(range);

  const fetchData = useCallback(async (currentRange, { force = false } = {}) => {
    if (!force) {
      const cached = getCachedAnalytics(currentRange);
      if (cached) {
        setData(cached);
        setLoading(false);
        setIsRefetching(false);
        return;
      }
    }

    if (!data) setLoading(true);
    else setIsRefetching(true);
    setError(null);

    try {
      const [overviewRes, trafficRes, topPagesRes, devicesRes, browsersRes, countriesRes] =
        await Promise.all([
          analyticsService.getOverview(currentRange),
          analyticsService.getTraffic(currentRange),
          analyticsService.getTopPages(currentRange),
          analyticsService.getDevices(currentRange),
          analyticsService.getBrowsers(currentRange),
          analyticsService.getCountries(currentRange),
        ]);

      const newData = {
        overview: overviewRes.data.data,
        traffic: trafficRes.data.data,
        topPages: topPagesRes.data.data,
        devices: devicesRes.data.data,
        browsers: browsersRes.data.data,
        countries: countriesRes.data.data,
      };
      setData(newData);
      setCachedAnalytics(currentRange, newData);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to load analytics data.";
      showToast("error", "Analytics Error", message);
      setError(err);
    } finally {
      setLoading(false);
      setIsRefetching(false);
    }
  }, [showToast, data]);

  useEffect(() => {
    if (previousRange.current !== range) {
      previousRange.current = range;
      fetchData(range);
    } else if (!data) {
      fetchData(range);
    }
  }, [range, fetchData, data]);

  const refetch = useCallback(() => fetchData(range, { force: true }), [range, fetchData]);

  return { data, loading, isRefetching, error, refetch };
}