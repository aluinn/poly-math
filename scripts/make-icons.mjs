// Draws the Polymath logo (a ring of 8 rounded segments, one per subject colour, around a bold "P")
// and saves every size the phone / Mac needs, plus a macOS .icns. Run with: npm run icons
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const subjects = JSON.parse(fs.readFileSync(path.join(root, "content/subjects.json"), "utf8"));
const icons = path.join(root, "public/icons");
const brand = path.join(root, "branding");
fs.mkdirSync(icons, { recursive: true });
fs.mkdirSync(brand, { recursive: true });

const PAPER = "#f1ede4";

/** The mark on a 100×100 canvas, centred at (50,50). */
function mark(colors = subjects.map((s) => s.color)) {
  const R = 38, STROKE = 11, GAP = 5;
  const cap = ((STROKE / 2) / R) * (180 / Math.PI); // round caps stick out this many degrees
  const span = 360 / colors.length - GAP - cap * 2;
  const pt = (deg) => [50 + R * Math.cos((deg * Math.PI) / 180), 50 + R * Math.sin((deg * Math.PI) / 180)];
  const arcs = colors
    .map((c, i) => {
      const mid = -90 + (i + 0.5) * (360 / colors.length);
      const [x1, y1] = pt(mid - span / 2);
      const [x2, y2] = pt(mid + span / 2);
      return `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}" stroke="${c}" stroke-width="${STROKE}" stroke-linecap="round" fill="none"/>`;
    })
    .join("");
  const p = `<path d="M43 69V31H53a10.5 10.5 0 0 1 0 21H43" stroke="${PAPER}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  return arcs + p;
}

const defs = `<defs><radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0%" stop-color="#23262c"/><stop offset="100%" stop-color="#0b0c0e"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.45"/></filter></defs>`;

/** Full-bleed square (the phone/OS rounds the corners itself). */
function square(size, scale) {
  const off = (size - 100 * scale * (size / 100)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${defs}
<rect width="${size}" height="${size}" fill="url(#g)"/>
<g transform="translate(${off} ${off}) scale(${(size / 100) * scale})">${mark()}</g></svg>`;
}

/** macOS-style icon: rounded body with a soft shadow, on a transparent 1024 canvas. */
function mac() {
  const s = 1024, body = 824, rx = 186, off = (s - body) / 2, m = 0.66 * (body / 100);
  const mo = off + (body - 100 * m) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${defs}
<rect x="${off}" y="${off}" width="${body}" height="${body}" rx="${rx}" fill="url(#g)" filter="url(#sh)"/>
<rect x="${off + 3}" y="${off + 3}" width="${body - 6}" height="${body - 6}" rx="${rx - 3}" fill="none" stroke="#ffffff" stroke-opacity="0.10" stroke-width="6"/>
<g transform="translate(${mo} ${mo}) scale(${m})">${mark()}</g></svg>`;
}

const png = (svg, file) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);

await png(square(192, 0.8), path.join(icons, "icon-192.png"));
await png(square(512, 0.8), path.join(icons, "icon-512.png"));
await png(square(180, 0.8), path.join(icons, "apple-touch-icon.png"));
await png(square(512, 0.6), path.join(icons, "maskable-512.png")); // extra padding: "maskable" icons get cropped by the OS
await png(mac(), path.join(brand, "mac-icon-1024.png"));

// Standalone vector logo (mark on transparent background) for use anywhere.
fs.writeFileSync(path.join(brand, "logo.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">${mark()}</svg>\n`);

// macOS .icns (needs the built-in `iconutil`, so only on a Mac).
try {
  const set = path.join(brand, "polymath.iconset");
  fs.rmSync(set, { recursive: true, force: true });
  fs.mkdirSync(set);
  for (const [name, px] of [["16x16", 16], ["16x16@2x", 32], ["32x32", 32], ["32x32@2x", 64], ["128x128", 128], ["128x128@2x", 256], ["256x256", 256], ["256x256@2x", 512], ["512x512", 512], ["512x512@2x", 1024]]) {
    await sharp(path.join(brand, "mac-icon-1024.png")).resize(px, px).png().toFile(path.join(set, `icon_${name}.png`));
  }
  execFileSync("iconutil", ["-c", "icns", set, "-o", path.join(brand, "polymath.icns")]);
  fs.rmSync(set, { recursive: true, force: true });
  console.log("✓ polymath.icns");
} catch {
  console.log("(skipped .icns: iconutil is only available on macOS)");
}
console.log("✓ logo, app icons and Mac icon written");
