import { useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { authService } from "../../services/auth/authService";
import { useToast } from "../../components/ui/Toast/ToastContext";

export default function SocialCallbackPage() {
  const { provider } = useParams();
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!provider || !code) {
      showToast("error", "Error", "Invalid callback.");
      navigate("/login", { replace: true });
      return;
    }

    authService
      .handleSocialCallback(provider, code, state)
      .then((res) => {
        const { token, user } = res.data;
        localStorage.setItem("auth_token", token);
        // Optionally set user in AuthContext; we can trigger a reload or similar
        navigate("/dashboard", { replace: true });
        showToast("success", "Success", `Logged in via ${provider}`);
      })
      .catch((err) => {
        const msg = err.response?.data?.message || "Social login failed.";
        showToast("error", "Error", msg);
        navigate("/login", { replace: true });
      });
  }, []);

  return null; // This page does not render anything; it just processes and redirects.
}