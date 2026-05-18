import { usePasswordStrength } from "../../hooks/auth/usePasswordStrength";

export default function PasswordStrengthMeter({ password }) {
  const { strength, label } = usePasswordStrength(password);

  return (
    <div className="password-strength" id="passwordStrength">
      <div className={`strength-bar ${label.className}`}></div>
      <span className="strength-text" style={{ color: label.color }}>
        {label.text}
      </span>
    </div>
  );
}