const CACHE_PREFIX = "ttmc_v1_";
const CACHE_TTL_MS = 15 * 60 * 1000;

export function readCache(username) {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + username.toLowerCase());
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) {
      sessionStorage.removeItem(CACHE_PREFIX + username.toLowerCase());
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function writeCache(username, data) {
  try {
    const payload = JSON.stringify({ savedAt: Date.now(), data });
    sessionStorage.setItem(CACHE_PREFIX + username.toLowerCase(), payload);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}
