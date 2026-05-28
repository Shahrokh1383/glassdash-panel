const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

export function getCachedAnalytics(range) {
  const cached = cache.get(range);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL) {
    cache.delete(range);
    return null;
  }
  return cached.data;
}

export function setCachedAnalytics(range, data) {
  cache.set(range, { data, timestamp: Date.now() });
}