/**
 * Detect device type and browser from user agent.
 * Returns { device: string, browser: string }.
 */
export function getDeviceInfo() {
  const ua = navigator.userAgent;

  // Device detection
  let device = 'Desktop';
  if (/Mobi|Android/i.test(ua)) {
    device = 'Mobile';
  } else if (/Tablet|iPad/i.test(ua) || (navigator.maxTouchPoints > 1 && !/Mobi/i.test(ua))) {
    device = 'Tablet';
  }

  // Browser detection
  let browser = 'Unknown';
  if (ua.includes('Firefox')) {
    browser = 'Firefox';
  } else if (ua.includes('Edg')) {
    browser = 'Edge';
  } else if (ua.includes('Chrome') && !ua.includes('Edg')) {
    browser = 'Chrome';
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser = 'Safari';
  } else if (ua.includes('OPR') || ua.includes('Opera')) {
    browser = 'Opera';
  }

  return { device, browser };
}