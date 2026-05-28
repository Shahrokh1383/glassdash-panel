import AuthCard from "./AuthCard";
import ThemeToggle from "./ThemeToggle";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      {/* Background Effects */}
      <div className="bg-effects">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <ThemeToggle />

      <div className="auth-container">
        <AuthCard>
          <div className="auth-header">
            <h1 className="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </div>
          {children}
        </AuthCard>
      </div>

      <footer className="auth-page-footer">
        <p>Copyright © 2026 Your Company. Designed by <a href="https://github.com/Shahrokh1383">Shahrokh1383</a></p>
      </footer>
    </div>
  );
}