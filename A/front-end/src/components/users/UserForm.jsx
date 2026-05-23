import React, { useState } from "react";
import { validateEmail } from "../../utils/validation";

const UserForm = ({ initialData = {}, onSubmit, isEdit = false, formId = "user-form" }) => {
  const [form, setForm] = useState({
    name: initialData.name || "",
    email: initialData.email || "",
    role: initialData.role || "User",
    phone: initialData.phone || "",
    bio: initialData.bio || "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required.";
    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!validateEmail(form.email)) {
      newErrors.email = "Invalid email format.";
    }
    if (!isEdit) {
      if (!form.password) {
        newErrors.password = "Password is required.";
      } else if (form.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters.";
      }
      if (form.password !== form.password_confirmation) {
        newErrors.password_confirmation = "Passwords do not match.";
      }
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      phone: form.phone,
      bio: form.bio,
    };
    if (!isEdit) {
      payload.password = form.password;
      payload.password_confirmation = form.password_confirmation;
    }
    onSubmit(payload);
  };

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Full Name</label>
        <input
          type="text"
          name="name"
          className="form-control-glass"
          value={form.name}
          onChange={handleChange}
          placeholder="Full name"
        />
        {errors.name && <small className="text-danger">{errors.name}</small>}
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          name="email"
          className="form-control-glass"
          value={form.email}
          onChange={handleChange}
          placeholder="Email address"
        />
        {errors.email && <small className="text-danger">{errors.email}</small>}
      </div>

      <div className="form-group">
        <label>Role</label>
        <select
          name="role"
          className="form-control-glass"
          value={form.role}
          onChange={handleChange}
        >
          <option value="Administrator">Administrator</option>
          <option value="Editor">Editor</option>
          <option value="Moderator">Moderator</option>
          <option value="User">User</option>
        </select>
      </div>

      {!isEdit && (
        <>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              className="form-control-glass"
              value={form.password}
              onChange={handleChange}
              placeholder="Min 8 characters"
            />
            {errors.password && <small className="text-danger">{errors.password}</small>}
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="password_confirmation"
              className="form-control-glass"
              value={form.password_confirmation}
              onChange={handleChange}
              placeholder="Re-enter password"
            />
            {errors.password_confirmation && (
              <small className="text-danger">{errors.password_confirmation}</small>
            )}
          </div>
        </>
      )}

      <div className="form-group">
        <label>Phone</label>
        <input
          type="text"
          name="phone"
          className="form-control-glass"
          value={form.phone}
          onChange={handleChange}
          placeholder="Optional"
        />
      </div>

      <div className="form-group">
        <label>Bio</label>
        <input
          type="text"
          name="bio"
          className="form-control-glass"
          value={form.bio}
          onChange={handleChange}
          placeholder="Optional"
        />
      </div>
    </form>
  );
};

export default UserForm;