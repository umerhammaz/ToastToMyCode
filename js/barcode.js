const BAR_COUNT = 34;

function hashSeed(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateBarcode(username) {
  let state = hashSeed(username.toLowerCase() || "toast");
  const bars = [];

  for (let i = 0; i < BAR_COUNT; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const width = (state % 3) + 1;
    bars.push(width);
  }

  const numA = String(hashSeed(username + "_a") % 10000).padStart(4, "0");
  const numB = String(hashSeed(username + "_b") % 10000).padStart(4, "0");
  return { bars, code: `0404-${numA}-${numB}` };
}
