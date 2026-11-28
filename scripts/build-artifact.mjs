// Builds ONE self-contained HTML file (dist-artifact/polymath.html) from the real app's code:
// every lesson, every screen, the styles and React, all inlined. Used to publish Polymath as a Claude artifact.
//   npm run artifact
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import esbuild from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const require = createRequire(import.meta.url);

execFileSync("node", ["scripts/build-content.mjs"], { stdio: "inherit" });

// 1. JavaScript: bundle React + the app + all lessons.
const result = await esbuild.build({
  entryPoints: ["artifact/main.tsx"],
  bundle: true,
  write: false,
  minify: !process.argv.includes("--debug"),
  format: "iife",
  target: "es2020",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"', __EMBED__: "true" },
  alias: { "next/navigation": "./artifact/shims/navigation.tsx", "next/link": "./artifact/shims/link.tsx" },
  logLevel: "warning",
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

// 2. CSS: compile Tailwind + our styles, then scope the theme switch to <body> so it can't clash with the host page.
const postcss = require("postcss");
const tailwind = require("@tailwindcss/postcss");
const cssPath = path.join(root, "app/globals.css");
const compiled = await postcss([tailwind()]).process(fs.readFileSync(cssPath, "utf8"), { from: cssPath });
let css = compiled.css
  .replaceAll('[data-theme="dark"]', '[data-pm-theme="dark"]')
  .replaceAll('[data-theme="light"]', '[data-pm-theme="light"]');
css = (await esbuild.transform(css, { loader: "css", minify: true })).code;

// 3. One HTML file.
const html = `<title>Polymath</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..800&family=Inter:wght@400..800&display=swap">
<style>
:root{--font-inter:"Inter",ui-sans-serif,system-ui,sans-serif;--font-fraunces:"Fraunces","Iowan Old Style",Georgia,serif}
${css}
body{margin:0}
</style>
<div id="polymath-root"></div>
<script>${js}</script>
`;
fs.mkdirSync("dist-artifact", { recursive: true });
fs.writeFileSync("dist-artifact/polymath.html", html);
console.log(`✓ dist-artifact/polymath.html  (${(html.length / 1024).toFixed(0)} KB: ${(js.length / 1024).toFixed(0)} KB script, ${(css.length / 1024).toFixed(0)} KB styles)`);
