import { createContext, useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/auth/authService";
import { useToast } from "../../components/ui/Toast/ToastContext";
import { isAdminRole } from "../../utils/roles";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("auth_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token && !user) {
      // In production, fetch user profile from GET /api/user here
      // For now, user data is restored from localStorage
    }
  }, [user]);

  // Helper to store token + user and redirect
  const handleAuthSuccess = useCallback(
    (data) => {
      const { token, user } = data;
      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_user", JSON.stringify(user));
      setUser(user);
      navigate("/dashboard", { replace: true });
    },
    [navigate]
  );

  const login = useCallback(
    async (email, password, remember = false) => {
      setLoading(true);
      try {
        const res = await authService.login({ email, password, remember });
        const { user: responseUser } = res.data;

        if (!isAdminRole(responseUser.role)) {
          showToast("error", "Access Denied", "Regular users cannot login.");
          return;
        }

        handleAuthSuccess(res.data);
        showToast("success", "Success", "Welcome back!");
      } catch (err) {
        const msg = err.response?.data?.message || "Login failed.";
        showToast("error", "Error", msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleAuthSuccess, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
      showToast("success", "Logged out", "You have been logged out successfully.");
    } catch (err) {
      showToast("error", "Error", "Could not log out on server, but you have been logged out locally.");
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      setUser(null);
      navigate("/login", { replace: true });
    }
  }, [navigate, showToast]);

  const register = useCallback(
    async (formData) => {
      setLoading(true);
      try {
        const res = await authService.register(formData);
        const { user: newUser } = res.data;

        if (newUser.role === "User") {
          // User role: do NOT store token, ask to wait for approval
          showToast(
            "success",
            "Registration Successful",
            "Your account has been created. Please wait for admin approval before logging in."
          );
          navigate("/login", { replace: true });
          return;
        }

        // Only for admin roles (should not happen in current backend, but future-proof)
        handleAuthSuccess(res.data);
        showToast("success", "Success", "Registration successful!");
      } catch (err) {
        const msg = err.response?.data?.message || "Registration failed.";
        showToast("error", "Error", msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleAuthSuccess, showToast, navigate]
  );

  const handleSocialCallback = useCallback(
    async (provider, code, state) => {
      setLoading(true);
      try {
        const res = await authService.handleSocialCallback(provider, code, state);
        const { user: socialUser } = res.data;

        if (!isAdminRole(socialUser.role)) {
          showToast(
            "error",
            "Access Denied",
            "Social login is restricted to admin roles only."
          );
          navigate("/login", { replace: true });
          return;
        }

        handleAuthSuccess(res.data);
        showToast("success", "Success", `Logged in via ${provider}`);
      } catch (err) {
        const msg = err.response?.data?.message || "Social login failed.";
        showToast("error", "Error", msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleAuthSuccess, showToast, navigate]
  );

  const forgotPassword = useCallback(
    async (email) => {
      setLoading(true);
      try {
        const res = await authService.forgotPassword({ email });
        showToast(
          "success",
          "Email Sent",
          res.data.message || "Check your inbox."
        );
        return res.data;
      } catch (err) {
        const msg = err.response?.data?.message || "Request failed.";
        showToast("error", "Error", msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const resetPassword = useCallback(
    async (data) => {
      setLoading(true);
      try {
        await authService.resetPassword(data);
        showToast(
          "success",
          "Success",
          "Password reset successfully. Please login."
        );
        navigate("/login");
      } catch (err) {
        const msg = err.response?.data?.message || "Reset failed.";
        showToast("error", "Error", msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showToast, navigate]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        forgotPassword,
        resetPassword,
        logout,
        handleSocialCallback,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}