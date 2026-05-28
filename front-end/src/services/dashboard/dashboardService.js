import api from "../api";

const dashboardService = {
  /**
   * Fetches dashboard data.
   * @param {string} period - "daily" | "weekly" | "monthly"
   * @returns {Promise<Object>}
   */
  getDashboardData(period = "daily") {
    return api.get("/dashboard", { params: { period } });
  },
};

export default dashboardService;