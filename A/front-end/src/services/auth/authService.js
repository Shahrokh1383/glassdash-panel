import api from "../api";

export const authService = {
  register(data) {
    return api.post("/auth/register", data);
  },

  login(data) {
    return api.post("/auth/login", data);
  },

  verify2FA(pendingToken, code, remember = false) {
    return api.post(
      "/auth/verify-2fa",
      { code, remember },
      {
        headers: {
          Authorization: `Bearer ${pendingToken}`,
        },
      }
    );
  },

  forgotPassword(data) {
    return api.post("/auth/forgot-password", data);
  },

  resetPassword(data) {
    return api.post("/auth/reset-password", data);
  },

  logout() {
    return api.post("/auth/logout");
  },

  getSocialRedirect(provider) {
    return api.get(`/auth/${provider}/redirect`);
  },

  handleSocialCallback(provider, code, state) {
    return api.get(`/auth/${provider}/callback`, { params: { code, state } });
  },

  getUser() {
    return api.get("/settings/profile");
  }
};