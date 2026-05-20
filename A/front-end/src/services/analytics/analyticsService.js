import api from "../api";

const analyticsService = {
  /**
   * Fetch all analytics overview KPIs.
   * @param {string} range - "7d" | "30d" | "90d"
   * @returns {Promise}
   */
  getOverview(range = "30d") {
    return api.get("/analytics/overview", { params: { range } });
  },

  /**
   * Daily traffic data (page_views + visitors).
   * @param {string} range
   * @returns {Promise}
   */
  getTraffic(range = "30d") {
    return api.get("/analytics/traffic", { params: { range } });
  },

  /**
   * Top 10 pages by view count.
   * @param {string} range
   * @returns {Promise}
   */
  getTopPages(range = "30d") {
    return api.get("/analytics/top-pages", { params: { range } });
  },

  /**
   * Device breakdown.
   * @param {string} range
   * @returns {Promise}
   */
  getDevices(range = "30d") {
    return api.get("/analytics/devices", { params: { range } });
  },

  /**
   * Browser breakdown.
   * @param {string} range
   * @returns {Promise}
   */
  getBrowsers(range = "30d") {
    return api.get("/analytics/browsers", { params: { range } });
  },

  /**
   * Country breakdown.
   * @param {string} range
   * @returns {Promise}
   */
  getCountries(range = "30d") {
    return api.get("/analytics/countries", { params: { range } });
  },
};

export default analyticsService;