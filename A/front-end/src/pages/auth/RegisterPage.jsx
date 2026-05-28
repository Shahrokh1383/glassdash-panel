import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import PasswordStrengthMeter from "../../components/auth/PasswordStrengthMeter";
import SocialLoginButtons from "../../components/auth/SocialLoginButtons";
import { useAuth } from "../../hooks/auth/useAuth";
import { useDocumentTitle } from "../../hooks/auth/useDocumentTitle";
import { validateEmail } from "../../utils/validation";

export default function RegisterPage() {
  useDocumentTitle("Create Account");

  const { register, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (name.trim().length < 2) return;
    if (!validateEmail(email)) return;
    if (password.length < 8) return;
    if (!/[0-9]/.test(password)) {
      setPasswordError('Password must contain at least one number.');
      return;
    }
    setPasswordError('');
    if (password !== confirmPassword) return;
    if (!acceptedTerms) return;

    try {
      await register({
        name: name.trim(),
        email,
        password,
        password_confirmation: confirmPassword,
        accepted_terms: acceptedTerms,
      });
    } catch {
      // handled by context
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Start your journey with GlassDash">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            type="text"
            id="fullName"
            className="form-control-glass"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>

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
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        {password && <PasswordStrengthMeter password={password} />}
        {passwordError && <div style={{ color: 'var(--coral)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{passwordError}</div>}

        <PasswordInput
          id="confirmPassword"
          label="Confirm Password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          toggleId="confirmPasswordToggle"
        />

        <div className="auth-options">
          <label className="checkbox-wrapper">
            <input
              type="checkbox"
              id="agreeTerms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              required
            />
            <span className="checkmark"></span>
            <span className="checkbox-label">
              I agree to the <Link to="/terms" className="auth-link">Terms & Conditions</Link>
            </span>
          </label>
        </div>

        <button type="submit" className={`btn-auth btn-primary-auth ${loading ? "loading" : ""}`} disabled={loading}>
          <span>{loading ? "Creating..." : "Create Account"}</span>
          <i className="fa-solid fa-arrow-right"></i>
        </button>
      </form>

      <div className="auth-divider">
        <span>or sign up with</span>
      </div>

      <SocialLoginButtons />

      <div className="auth-footer">
        <p>
          Already have an account?{" "}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}