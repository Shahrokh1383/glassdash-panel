import api from "../api";

const usersService = {
  /**
   * Fetch paginated users list.
   * @param {Object} params - { page, search, per_page }
   */
  list(params = {}) {
    return api.get("/users", { params });
  },

  /**
   * Create a new user.
   */
  create(data) {
    return api.post("/users", data);
  },

  /**
   * Get a single user by ID.
   */
  get(id) {
    return api.get(`/users/${id}`);
  },

  /**
   * Show stats
   */
  stats() {
    return api.get("/users/stats");
  },

  /**
   * Update an existing user.
   */
  update(id, data) {
    return api.put(`/users/${id}`, data);
  },

  /**
   * Soft-delete a user.
   */
  delete(id) {
    return api.delete(`/users/${id}`);
  },

  /**
   * Export users as CSV (returns blob).
   */
  export() {
    return api.get("/users/export", { responseType: "blob" });
  },
};

export default usersService;