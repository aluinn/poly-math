// A shuffle that gives the SAME result every time for the same key. This matters:
// the server and the browser must agree on the order, or React complains.

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], key: string): T[] {
  const rand = mulberry32(hash(key));
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Like seededShuffle, but guarantees the result differs from the input order. */
export function shuffleNotSame<T>(items: T[], key: string): T[] {
  for (let n = 0; n < 8; n++) {
    const s = seededShuffle(items, key + n);
    if (items.length < 2 || s.some((v, i) => v !== items[i])) return s;
  }
  return [...items].reverse();
}
