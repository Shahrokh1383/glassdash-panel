// src/pages/auth/LoginPage.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import SocialLoginButtons from "../../components/auth/SocialLoginButtons";
import TwoFactorChallenge from "../../components/auth/TwoFactorChallenge";
import { useAuth } from "../../hooks/auth/useAuth";
import { useDocumentTitle } from "../../hooks/auth/useDocumentTitle";
import { validateEmail } from "../../utils/validation";
import { authService } from "../../services/auth/authService";

export default function LoginPage() {
  useDocumentTitle("Login");

  const { login, finalizeLogin, loading } = useAuth();
  const [email, setEmail] = useState(localStorage.getItem("rememberedEmail") || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [step, setStep] = useState("credentials"); // "credentials" or "2fa"
  const [pendingToken, setPendingToken] = useState(null);
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [twoFAError, setTwoFAError] = useState("");

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email) || password.length < 6) return;

    if (remember) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    try {
      const data = await login(email, password, remember);
      if (data.requires_2fa) {
        setPendingToken(data.token);
        setStep("2fa");
        setTwoFAError("");
      } else {
        // Normal login (no 2FA)
        finalizeLogin(data.token, data.user);
      }
    } catch {
      // error toast already shown by AuthContext
    }
  };

  const handle2FASubmit = async (code) => {
    setTwoFALoading(true);
    setTwoFAError("");
    try {
      const res = await authService.verify2FA(pendingToken, code, remember);
      finalizeLogin(res.data.token, res.data.user);
    } catch (err) {
      setTwoFAError(
        err.response?.data?.message || "Verification failed. Please try again."
      );
    } finally {
      setTwoFALoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue to GlassDash">
      {step === "credentials" ? (
        <form className="auth-form" onSubmit={handleCredentialsSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-control-glass"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <PasswordInput
            id="password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            toggleId="passwordToggle"
          />

          <div className="auth-options">
            <label className="checkbox-wrapper">
              <input
                type="checkbox"
                id="rememberMe"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span className="checkmark"></span>
              <span className="checkbox-label">Remember me</span>
            </label>
            <Link to="/forgot-password" className="auth-link">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className={`btn-auth btn-primary-auth ${loading ? "loading" : ""}`}
            disabled={loading}
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </form>
      ) : (
        <TwoFactorChallenge
          onSubmit={handle2FASubmit}
          loading={twoFALoading}
          error={twoFAError}
        />
      )}

      <div className="auth-divider">
        <span>or continue with</span>
      </div>

      <SocialLoginButtons />

      <div className="auth-footer">
        <p>
          Don't have an account?{" "}
          <Link to="/register" className="auth-link">
            Create Account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}