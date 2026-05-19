// src/routes/AppRoutes.jsx

import { Routes, Route, Navigate } from "react-router-dom";
import GeneralLayout from "../components/shared/layout/GeneralLayout";
import DashboardPage from "../pages/dashboard/DashboardPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import SocialCallbackPage from "../pages/auth/SocialCallbackPage";
import ProtectedRoute from "../components/auth/ProtectedRoute";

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

      {/* Protected routes – wrap the entire layout so all nested pages are guarded */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <GeneralLayout />
          </ProtectedRoute>
        }
      >
        {/* The dashboard main view */}
        <Route index element={<DashboardPage />} />

        {/* Future protected sub-pages can be added here, e.g.:
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="users" element={<UsersPage />} />
        */}
      </Route>

      {/* Unknown routes redirect to login (as per original logic) */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}