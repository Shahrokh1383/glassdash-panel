import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import SocialLoginButtons from "../../components/auth/SocialLoginButtons";
import { useAuth } from "../../hooks/auth/useAuth";
import { useDocumentTitle } from "../../hooks/auth/useDocumentTitle";
import { validateEmail } from "../../utils/validation";

export default function LoginPage() {
  useDocumentTitle("Login");

  const { login, loading } = useAuth();
  const [email, setEmail] = useState(localStorage.getItem("rememberedEmail") || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      return; // Toast handled in context? We'll show toast via useToast if needed, but context's login will throw and show toast.
      // For client-side validation, we can add a toast here as well.
    }
    if (password.length < 6) {
      // We'll let API return error, but we can show a quick toast
      return;
    }

    if (remember) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    try {
      await login(email, password, remember);
    } catch {
      // error toast already shown by context
    }
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue to GlassDash">
      <form className="auth-form" onSubmit={handleSubmit}>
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

        <button type="submit" className={`btn-auth btn-primary-auth ${loading ? "loading" : ""}`} disabled={loading}>
          <span>{loading ? "Signing in..." : "Sign In"}</span>
          <i className="fa-solid fa-arrow-right"></i>
        </button>
      </form>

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