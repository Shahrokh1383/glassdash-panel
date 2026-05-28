import { useState, useEffect, useCallback } from "react";
import usersService from "../../services/users/usersService";
import { useToast } from "../../components/ui/Toast/ToastContext";

export function useUserStats() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeNow: 0,
    newToday: 0,
    premiumUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const response = await usersService.stats();
      const { data } = response.data; // { total_users, active_now, new_today, premium_users }
      setStats({
        totalUsers: data.total_users ?? 0,
        activeNow: data.active_now ?? 0,
        newToday: data.new_today ?? 0,
        premiumUsers: data.premium_users ?? 0,
      });
    } catch (err) {
      const message = err.response?.data?.message || "Failed to load user statistics.";
      showToast("error", "Error", message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}