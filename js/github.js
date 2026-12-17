import { readCache, writeCache } from "./cache.js";

const API_BASE = "https://api.github.com";
const REQUEST_TIMEOUT_MS = 10000;
const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export const ERR_CODE = {
  INVALID: "INVALID",
  NOT_FOUND: "NOT_FOUND",
  RATE_LIMIT: "RATE_LIMIT",
  NETWORK: "NETWORK",
};

function makeError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

export function cleanUsername(raw) {
  return raw.trim().replace(/^@+/, "");
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    });

    if (res.status === 404) {
      throw makeError(ERR_CODE.NOT_FOUND, "user not found");
    }
    if (res.status === 403 || res.status === 429) {
      throw makeError(ERR_CODE.RATE_LIMIT, "rate limited");
    }
    if (!res.ok) {
      throw makeError(ERR_CODE.NETWORK, `http ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    if (err.code) throw err;
    throw makeError(ERR_CODE.NETWORK, "network error");
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchGitHubBundle(rawInput) {
  const username = cleanUsername(rawInput);
  if (!USERNAME_PATTERN.test(username)) {
    throw makeError(ERR_CODE.INVALID, "not a valid github username");
  }

  const cached = readCache(username);
  if (cached) return cached;

  const encoded = encodeURIComponent(username);
  const profile = await fetchJson(`${API_BASE}/users/${encoded}`);
  const repos = await fetchJson(`${API_BASE}/users/${encoded}/repos?sort=updated&per_page=100`);

  let events = [];
  try {
    events = await fetchJson(`${API_BASE}/users/${encoded}/events/public?per_page=30`);
  } catch {
    // Public events are optional; keep the receipt working if skipped.
  }

  const bundle = { profile, repos, events };
  writeCache(username, bundle);
  return bundle;
}
