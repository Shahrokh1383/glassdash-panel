import api from "../api";

export const settingsService = {
  // Profile
  getProfile: () => api.get("/settings/profile"),
  updateProfile: (data) => api.put("/settings/profile", data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return api.post("/settings/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteAvatar: () => api.delete("/settings/avatar"),

  // Security
  changePassword: (data) => api.post("/settings/change-password", data),
  enable2FA: () => api.post("/settings/2fa/enable"),
  confirm2FA: (code) => api.post("/settings/2fa/confirm", { code }),
  disable2FA: (code) => api.post("/settings/2fa/disable", { code }),

  // Sessions (Tokens)
  getTokens: () => api.get("/settings/tokens"),
  revokeToken: (id) => api.delete(`/settings/tokens/${id}`),
};