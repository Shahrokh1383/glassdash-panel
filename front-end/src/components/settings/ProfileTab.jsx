import React, { useState, useRef, useEffect } from "react";
import { useSettingsData } from "../../hooks/settings/useSettingsData";
import GlassCard from "../shared/cards/GlassCard";
import Modal from "../shared/ui/Modal";
import { useAuth } from "../../hooks/auth/useAuth";

const ProfileTab = () => {
  const { profile, updateProfile, handleAvatarUpload, handleAvatarDelete } = useSettingsData();
  const { updateUser } = useAuth();  // ← global user updater

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Pre-fill when profile loads
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = await updateProfile(form);
    setIsSubmitting(false);
    if (success) {
      // Sync global user
      updateUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        bio: form.bio,
      });
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

   const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const newAvatarUrl = await handleAvatarUpload(file);
    if (newAvatarUrl !== null) {
      updateUser({ avatar: newAvatarUrl });
    }
    e.target.value = "";
  };

  const handleAvatarPreviewClick = () => {
    if (profile?.avatar) {
      setIsAvatarModalOpen(true);
    }
  };

  const handleDeleteAvatar = async () => {
    await handleAvatarDelete();   // returns null
    updateUser({ avatar: null });
    setIsAvatarModalOpen(false);
  };

  const getInitials = () => {
    if (!profile?.name) return "??";
    const parts = profile.name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return profile.name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <div className="settings-tab-content active" id="profile-tab">
        <GlassCard className="settings-content-card">
          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar-wrapper">
              <div
                className="profile-avatar"
                onClick={handleAvatarPreviewClick}
                style={{ cursor: profile?.avatar ? "pointer" : "default" }}
              >
                {profile?.avatar ? (
                  <img
                    src={profile.avatar}
                    alt="Avatar"
                    style={{ width: "100%", height: "100%", borderRadius: "20px", objectFit: "cover" }}
                  />
                ) : (
                  getInitials()
                )}
              </div>
              <button className="avatar-edit-btn" onClick={handleAvatarClick}>
                <i className="fa-solid fa-pencil" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: "none" }}
              />
            </div>
            <div className="profile-info">
              <h3 className="profile-name">{profile?.name || "Unknown"}</h3>
              <p className="profile-meta">
                {profile?.email} • {profile?.role || "User"}
              </p>
            </div>
          </div>

          {/* Profile Information Form */}
          <form onSubmit={handleSubmit}>
            {/* ... form fields unchanged ... */}
            <div className="settings-section">
              <h4 className="settings-section-title">Profile Information</h4>
              <div className="row g-3">
                <div className="col-12">
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      type="text"
                      className="form-control-glass"
                      id="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      className="form-control-glass"
                      id="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control-glass"
                      id="phone"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="col-12">
                  <div className="form-group">
                    <label htmlFor="bio">Bio</label>
                    <textarea
                      className="form-control-glass"
                      id="bio"
                      rows="3"
                      value={form.bio}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="settings-actions">
              <button type="submit" className="btn-glass btn-primary" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn-glass"
                onClick={() =>
                  setForm({
                    name: profile?.name || "",
                    email: profile?.email || "",
                    phone: profile?.phone || "",
                    bio: profile?.bio || "",
                  })
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </GlassCard>
      </div>

      {/* Avatar Preview/Delete Modal */}
      <Modal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        title="Profile Picture"
        footer={
          <button className="btn-glass btn-danger" onClick={handleDeleteAvatar}>
            <i className="fa-solid fa-trash" /> Delete Avatar
          </button>
        }
      >
        <div className="text-center">
          <div
            style={{
              width: "200px",
              height: "200px",
              borderRadius: "20px",
              overflow: "hidden",
              margin: "0 auto 1rem",
            }}
          >
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt="Avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                className="profile-avatar"
                style={{ width: "100%", height: "100%", fontSize: "4rem", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                {getInitials()}
              </div>
            )}
          </div>
          <p style={{ color: "var(--text-secondary)" }}>
            You can remove your profile picture by clicking the delete button below.
          </p>
        </div>
      </Modal>
    </>
  );
};

export default ProfileTab;