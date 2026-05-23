import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="auth-loader">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div className="auth-loader">Access Denied</div>;
  }

  return children;
}