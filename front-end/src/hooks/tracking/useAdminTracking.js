import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackAdminPage } from '../../services/tracking/trackingService';
import { getDeviceInfo } from '../../utils/device';

/**
 * Generate or retrieve a persistent session ID for admin tracking.
 * Stored in localStorage so it survives refreshes.
 */
function getOrCreateSessionId() {
  const key = 'admin_tracking_session_id';
  let sessionId = localStorage.getItem(key);
  if (!sessionId) {
    // Use crypto API for strong UUID if available, else fallback
    sessionId = crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).substring(2);
    localStorage.setItem(key, sessionId);
  }
  return sessionId;
}

/**
 * Hook that automatically tracks admin page visits.
 * Call once inside the protected layout (e.g., GeneralLayout).
 * Every route change triggers a tracking call.
 */
export function useAdminTracking() {
  const location = useLocation();
  const lastTrackedPathRef = useRef('');

  useEffect(() => {
    const currentPath = location.pathname;

    // Prevent duplicate requests for the same path (e.g., re‑renders)
    if (currentPath === lastTrackedPathRef.current) {
      return;
    }

    const sessionId = getOrCreateSessionId();
    const { device, browser } = getDeviceInfo();

    // Fire‑and‑forget; silence any network errors
    trackAdminPage(currentPath, sessionId, device, browser, null).catch(() => {});

    lastTrackedPathRef.current = currentPath;
  }, [location.pathname]);
}