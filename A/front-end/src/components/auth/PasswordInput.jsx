import { useState, useRef, useEffect } from "react";

export default function PasswordInput({ id, label, placeholder, value, onChange, required = true, autoComplete, toggleId }) {
  const [showPassword, setShowPassword] = useState(false);
  const toggleBtnRef = useRef(null);

  const handleToggle = (e) => {
    e.preventDefault();
    setShowPassword((prev) => !prev);
  };

  // Manually swap FontAwesome icon class when state changes
  useEffect(() => {
    const btn = toggleBtnRef.current;
    if (!btn) return;
    const icon = btn.querySelector("i");
    if (!icon) return;
    if (showPassword) {
      icon.classList.remove("fa-eye");
      icon.classList.add("fa-eye-slash");
    } else {
      icon.classList.remove("fa-eye-slash");
      icon.classList.add("fa-eye");
    }
  }, [showPassword]);

  return (
    <div className="form-group">
      {label && <label htmlFor={id}>{label}</label>}
      <div className="password-input-wrapper">
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          className="form-control-glass"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="password-toggle"
          ref={toggleBtnRef}
          id={toggleId || `${id}Toggle`}
          onClick={handleToggle}
        >
          <i className="fa-solid fa-eye" data-fa-auto-replace="false"></i>
        </button>
      </div>
    </div>
  );
}