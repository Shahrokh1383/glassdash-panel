// src/routes/AppRoutes.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import GeneralLayout from "../components/shared/layout/GeneralLayout";
import DashboardPage from "../pages/dashboard/DashboardPage";
import AnalyticsPage from "../pages/analytics/AnalyticsPage";
import UsersPage from "../pages/users/UsersPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import SocialCallbackPage from "../pages/auth/SocialCallbackPage";
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Placeholder components for routes not yet fully built
const TransactionsPage = () => <div>Transactions (coming soon)</div>;
const SettingsPage = () => <div>Settings (coming soon)</div>;

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/auth/:provider/callback"
        element={<SocialCallbackPage />}
      />

      {/* Protected routes – GeneralLayout wraps all admin pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <GeneralLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["Administrator", "Moderator"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="settings" element={<SettingsPage />} />

      </Route>

      {/* Unknown routes redirect to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}