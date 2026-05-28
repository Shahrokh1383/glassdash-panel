import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import PasswordStrengthMeter from "../../components/auth/PasswordStrengthMeter";
import { useAuth } from "../../hooks/auth/useAuth";
import { useDocumentTitle } from "../../hooks/auth/useDocumentTitle";

export default function ResetPasswordPage() {
  useDocumentTitle("Reset Password");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const { resetPassword, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return;
    if (!/[0-9]/.test(password)) {
      setPasswordError('Password must contain at least one number.');
      return;
    }
    if (password !== confirmPassword) return;

    try {
      await resetPassword({ token, email, password, password_confirmation: confirmPassword });
    } catch {
      // handled
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your new password below">
      <form className="auth-form" onSubmit={handleSubmit}>
        <PasswordInput
          id="password"
          label="New Password"
          placeholder="Create a new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        {password && <PasswordStrengthMeter password={password} />}
        {passwordError && <div style={{ color: 'var(--coral)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{passwordError}</div>}

        <PasswordInput
          id="confirmPassword"
          label="Confirm New Password"
          placeholder="Confirm your new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          toggleId="confirmPasswordToggle"
        />

        <button type="submit" className={`btn-auth btn-primary-auth ${loading ? "loading" : ""}`} disabled={loading}>
          <span>{loading ? "Resetting..." : "Reset Password"}</span>
          <i className="fa-solid fa-rotate-right"></i>
        </button>
      </form>

      <div className="auth-footer">
        <p>
          Remember your password?{" "}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}