import api from "../api";

export const authService = {
  register(data) {
    return api.post("/auth/register", data);
  },

  login(data) {
    return api.post("/auth/login", data);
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
};