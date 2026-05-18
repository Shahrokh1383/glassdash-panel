export default function AuthCard({ children }) {
  return (
    <div className="glass-card auth-card">
      <div className="auth-logo">
        <div className="logo-icon">G</div>
      </div>
      {children}
    </div>
  );
}