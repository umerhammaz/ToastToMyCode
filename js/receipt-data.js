import { extractStats } from "./stats.js";
import { LANG_LINES, PAID_WITH, TOAST_QUOTES, trimName } from "./copy.js";

const MAX_ITEMS = 7;

function formatReceiptDate(date = new Date()) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" }).toLowerCase();
  const year = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} · ${hh}:${mm}`;
}

export function buildNotFoundReceipt(username) {
  return {
    username,
    printedAt: formatReceiptDate(),
    items: [
      { label: `searched for @${trimName(username, 14)}`, hours: 0 },
      { label: "nobody here by that name", hours: 0 },
    ],
    totalHours: 0,
    stars: 0,
    paidWith: "A TYPO",
    toast: "double check the spelling and try again",
  };
}

export function buildReceipt(profile, repos, events) {
  const s = extractStats(profile, repos, events);
  const items = [];

  if (s.totalRepos === 0) {
    items.push({ label: "0 public repos (top secret)", hours: 0 });
    items.push({ label: `${s.accountYears}y guarding private code`, hours: Math.max(2, s.accountYears * 4) });
    if (!s.hasBio) items.push({ label: "empty github bio", hours: 0 });
    if (s.following > s.followers + 3) {
      items.push({ label: `lurking on ${s.following} devs`, hours: 5 });
    }
    const totalHours = items.reduce((sum, item) => sum + item.hours, 0);
    return {
      username: s.username,
      printedAt: formatReceiptDate(),
      items,
      totalHours,
      stars: 0,
      paidWith: PAID_WITH.quiet,
      toast: TOAST_QUOTES.quiet,
    };
  }

  if (s.totalStars >= 200) {
    items.push({ label: `flexing ${s.totalStars.toLocaleString()} stars`, hours: Math.min(240, Math.round(s.totalStars / 8)) });
  } else if (s.zeroStarRepos >= 3) {
    items.push({ label: `${s.zeroStarRepos} repos with 0 stars`, hours: s.zeroStarRepos * 3 });
  }

  if (s.forkCount >= 2) {
    items.push({ label: `${s.forkCount} forks you never opened`, hours: Math.max(1, Math.round(s.forkCount * 0.5)) });
  }

  if (s.latePushTime) {
    items.push({ label: `pushing code at ${s.latePushTime} ☕`, hours: Math.max(3, s.latePushCount * 2) });
  } else if (s.weekendPushCount >= 2) {
    items.push({ label: `coding on weekends (x${s.weekendPushCount})`, hours: s.weekendPushCount * 3 });
  }

  if (s.lazyCommitCount > 0 && s.lazyCommitSample) {
    const times = s.lazyCommitCount > 1 ? ` (x${s.lazyCommitCount})` : "";
    items.push({ label: `commit "${s.lazyCommitSample}"${times}`, hours: Math.max(1, s.lazyCommitCount) });
  }

  if (s.graveyardRepo) {
    items.push({ label: `"${trimName(s.graveyardRepo)}" 🪦`, hours: 6 });
  } else if (s.staleRepos >= 3) {
    items.push({ label: `${s.staleRepos} repos gathering dust 🪦`, hours: s.staleRepos * 2 });
  }

  if (s.topLang && LANG_LINES[s.topLang]) {
    const langEntry = LANG_LINES[s.topLang];
    items.push({ label: langEntry.label, hours: langEntry.hours });
  } else if (s.topLang) {
    items.push({ label: `${s.topLangCount} repos in ${s.topLang.toLowerCase()}`, hours: s.topLangCount * 3 });
  }

  if (s.openIssues >= 15) {
    items.push({ label: `${s.openIssues} issues left on read`, hours: 0 });
  } else if (s.noDescRepos >= 3) {
    items.push({ label: `${s.noDescRepos} repos with no description`, hours: 0 });
  }

  if (!s.hasBio) {
    items.push({ label: "empty github bio", hours: 0 });
  } else if (s.following > s.followers * 2 && s.following >= 15) {
    items.push({ label: `following ${s.following}, followed by ${s.followers}`, hours: 2 });
  }

  if (s.noLicenseRepos >= 4 && items.length < MAX_ITEMS) {
    items.push({ label: `${s.noLicenseRepos} repos with no license`, hours: 0 });
  }

  const trimmed = items.slice(0, MAX_ITEMS);
  if (trimmed.length === 0) {
    trimmed.push({ label: `${s.ownRepoCount} tidy little repos`, hours: s.ownRepoCount * 4 });
  }

  const totalHours = trimmed.reduce((sum, item) => sum + item.hours, 0);

  let mood = "balanced";
  if (s.latePushTime) mood = "lateNight";
  else if (s.totalStars >= 200) mood = "famous";
  else if (s.zeroStarRepos >= 5 && s.totalStars < 10) mood = "zeroStars";

  return {
    username: s.username,
    printedAt: formatReceiptDate(),
    items: trimmed,
    totalHours,
    stars: s.totalStars,
    paidWith: PAID_WITH[mood],
    toast: TOAST_QUOTES[mood],
  };
}
