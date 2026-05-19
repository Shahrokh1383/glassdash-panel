import api from '../api';

/**
 * Sends an admin page view to the backend.
 * @param {string} pageUrl - current pathname (e.g., '/dashboard')
 * @param {string} sessionId - persistent session identifier
 * @param {string|null} device - optional device type
 * @param {string|null} browser - optional browser name
 * @param {string|null} country - optional country code
 * @returns {Promise}
 */
export function trackAdminPage(pageUrl, sessionId, device = null, browser = null, country = null) {
  return api.post('/track/admin-page', {
    page_url: pageUrl,
    session_id: sessionId,
    device,
    browser,
    country,
  });
}