import { useAuth } from "../../hooks/auth/useAuth";

export default function RequireRole({ roles, children, fallback = null }) {
  const { user } = useAuth();
  const allowed = roles.includes(user?.role);
  if (!allowed) {
    return fallback || <div className="auth-loader">Access Denied</div>;
  }
  return children;
}