// Draws the app icon (a ring of 8 dots — one per subject — around a bright centre)
// and saves it at every size the phone/Mac needs. Run with: npm run icons
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const subjects = JSON.parse(fs.readFileSync(path.join(root, "content/subjects.json"), "utf8"));
const out = path.join(root, "public/icons");
fs.mkdirSync(out, { recursive: true });

function svg(size, ringScale) {
  const c = size / 2;
  const R = size * ringScale; // ring radius
  const r = size * ringScale * 0.27; // dot radius
  const dots = subjects
    .map((s, i) => {
      const a = (i / subjects.length) * Math.PI * 2 - Math.PI / 2;
      return `<circle cx="${(c + R * Math.cos(a)).toFixed(1)}" cy="${(c + R * Math.sin(a)).toFixed(1)}" r="${r.toFixed(1)}" fill="${s.color}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs><radialGradient id="g" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#1d1f24"/><stop offset="100%" stop-color="#0c0d0f"/></radialGradient></defs>
    <rect width="${size}" height="${size}" fill="url(#g)"/>
    ${dots}
    <circle cx="${c}" cy="${c}" r="${(r * 1.55).toFixed(1)}" fill="#f1ede4"/>
  </svg>`;
}

const jobs = [
  ["icon-192.png", 192, 0.3],
  ["icon-512.png", 512, 0.3],
  ["apple-touch-icon.png", 180, 0.3],
  ["maskable-512.png", 512, 0.24], // extra padding: "maskable" icons get cropped by the OS
];
for (const [name, size, scale] of jobs) {
  await sharp(Buffer.from(svg(size, scale))).png().toFile(path.join(out, name));
  console.log("✓", name);
}
