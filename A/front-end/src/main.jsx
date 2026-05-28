import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ToastProvider } from "./components/ui/Toast/ToastContext";
import { AuthProvider } from "./context/auth/AuthContext";
import "./css/app.css";   // global styles
import "./css/auth.css";  // auth-specific styles
import "./css/dashboard.css"; // dashboard-specific style
import "./css/analytics.css"; // analytics-specific style
import "./css/users.css"; // users-specific style
import "./css/settings.css"; // settings-specific style
import "./css/terms.css"; // terms-specific style
import "./css/modal.css"; // modal-specific style

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);