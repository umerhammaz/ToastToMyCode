export const LOADING_LINES = [
  "checking your repos...",
  "counting abandoned side projects...",
  "reading your commit messages...",
  "warming up the receipt roll...",
];

export const NOTICE_COPY = {
  INVALID: "that doesn't look like a github username.",
  RATE_LIMIT: "github told us to slow down for a bit. try again soon.",
  NETWORK: "couldn't reach github right now. check your connection.",
};

export const LANG_LINES = {
  JavaScript: { label: "fighting node_modules", hours: 14 },
  TypeScript: { label: "arguing with typescript", hours: 16 },
  Python: { label: "importing someone else's code", hours: 8 },
  HTML: { label: "centering a div", hours: 11 },
  CSS: { label: "changing 1px back and forth", hours: 9 },
  Rust: { label: "battling the borrow checker", hours: 22 },
  Go: { label: "writing if err != nil again", hours: 10 },
  C: { label: "chasing a segfault", hours: 19 },
  "C++": { label: "waiting on the compiler", hours: 18 },
  Java: { label: "naming a 42-letter class", hours: 12 },
  PHP: { label: "pretending php is fine", hours: 9 },
  Swift: { label: "watching xcode freeze", hours: 15 },
};

export const TOAST_QUOTES = {
  lateNight: "maybe go to bed early tonight ☕",
  famous: "here's to shipping things people actually use 🥂",
  zeroStars: "nobody starred it, still counts 🥂",
  quiet: "quiet account, loud side-project folder",
  balanced: "here's to shipping anyway 🥂",
};

export const PAID_WITH = {
  lateNight: "YOUR SLEEP",
  famous: "YOUR WEEKENDS",
  zeroStars: "PURE HOPE",
  quiet: "GOOD INTENTIONS",
  balanced: "COFFEE & PATIENCE",
};

export function trimName(name, max = 17) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}
