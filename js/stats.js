const MS_PER_DAY = 86400000;
const STALE_DAYS = 180;
const LATE_HOUR_MAX = 4;

const GRAVEYARD_RE = /(final|v2|v3|temp|test|todo|demo|copy|untitled|practice|portfolio|new-)/i;
const LAZY_MSG_RE = /^(fix|fixed|wip|update|updated|test|asdf|init|changes|stuff|done|oops|save|minor|temp|lol|\.+)\b/i;

function formatClock(date) {
  const h24 = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, "0");
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 || 12;
  return `${h12}:${mins} ${suffix}`;
}

export function extractStats(profile, repos, events) {
  const ownRepos = repos.filter((r) => !r.fork);
  const forks = repos.filter((r) => r.fork);
  const now = Date.now();

  let totalStars = 0;
  let zeroStarRepos = 0;
  let noDescRepos = 0;
  let noLicenseRepos = 0;
  let staleRepos = 0;
  let openIssues = 0;
  const langCounts = {};
  let graveyardRepo = null;

  for (const repo of ownRepos) {
    totalStars += repo.stargazers_count || 0;
    if (repo.stargazers_count === 0) zeroStarRepos += 1;
    if (!repo.description) noDescRepos += 1;
    if (!repo.license) noLicenseRepos += 1;
    openIssues += repo.open_issues_count || 0;

    if (repo.pushed_at) {
      const daysOld = (now - new Date(repo.pushed_at).getTime()) / MS_PER_DAY;
      if (daysOld > STALE_DAYS) staleRepos += 1;
    }

    if (!graveyardRepo && GRAVEYARD_RE.test(repo.name)) {
      graveyardRepo = repo.name;
    }

    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }

  let topLang = null;
  let topLangCount = 0;
  for (const [lang, count] of Object.entries(langCounts)) {
    if (count > topLangCount) {
      topLang = lang;
      topLangCount = count;
    }
  }

  let latePushTime = null;
  let latePushCount = 0;
  let weekendPushCount = 0;
  let lazyCommitCount = 0;
  let lazyCommitSample = null;

  for (const ev of events) {
    if (ev.type !== "PushEvent") continue;

    const pushed = new Date(ev.created_at);
    const hour = pushed.getHours();
    const day = pushed.getDay();

    if (hour <= LATE_HOUR_MAX) {
      latePushCount += 1;
      if (!latePushTime) latePushTime = formatClock(pushed);
    }

    if (day === 0 || day === 6) {
      weekendPushCount += 1;
    }

    const commits = ev.payload?.commits || [];
    for (const commit of commits) {
      const firstLine = (commit.message || "").split("\n")[0].trim();
      if (firstLine && (LAZY_MSG_RE.test(firstLine) || firstLine.length <= 5)) {
        lazyCommitCount += 1;
        if (!lazyCommitSample) lazyCommitSample = firstLine.slice(0, 18);
      }
    }
  }

  const createdYear = profile.created_at ? new Date(profile.created_at).getFullYear() : new Date().getFullYear();
  const accountYears = Math.max(0, new Date().getFullYear() - createdYear);

  return {
    username: profile.login,
    totalRepos: repos.length,
    ownRepoCount: ownRepos.length,
    forkCount: forks.length,
    totalStars,
    zeroStarRepos,
    noDescRepos,
    noLicenseRepos,
    staleRepos,
    openIssues,
    graveyardRepo,
    topLang,
    topLangCount,
    latePushTime,
    latePushCount,
    weekendPushCount,
    lazyCommitCount,
    lazyCommitSample,
    hasBio: Boolean(profile.bio && profile.bio.trim()),
    followers: profile.followers || 0,
    following: profile.following || 0,
    accountYears,
  };
}
