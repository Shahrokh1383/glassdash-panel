import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { useAuth } from "../../hooks/auth/useAuth";
import { useDocumentTitle } from "../../hooks/auth/useDocumentTitle";
import { validateEmail } from "../../utils/validation";

export default function ForgotPasswordPage() {
  useDocumentTitle("Forgot Password");
  const { forgotPassword, loading } = useAuth();
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) return;

    try {
      const data = await forgotPassword(email);

      if (data?.reset_link) {
        const url = new URL(data.reset_link);
        const token = url.searchParams.get("token");
        const emailParam = url.searchParams.get("email");
        if (token && emailParam) {
          navigate(`/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(emailParam)}`);
          return;
        }
      }
    } catch {
      // handled
    }
  };

  return (
    <AuthLayout title="Forgot Password?" subtitle="Enter your email to receive a reset link">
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

        <button type="submit" className={`btn-auth btn-primary-auth ${loading ? "loading" : ""}`} disabled={loading}>
          <span>{loading ? "Sending..." : "Send Reset Link"}</span>
          <i className="fa-solid fa-paper-plane"></i>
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