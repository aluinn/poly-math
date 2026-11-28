// `npm run dev` runs this: it starts the content watcher AND the Next.js dev server together,
// so lessons you add or edit in /content appear straight away.
import { spawn } from "node:child_process";

const extra = process.argv.slice(2);
const watcher = spawn("node", ["scripts/build-content.mjs", "--watch"], { stdio: "inherit" });
const next = spawn("npx", ["next", "dev", ...extra], { stdio: "inherit" });

const stop = () => {
  watcher.kill();
  next.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", (code) => {
  watcher.kill();
  process.exit(code ?? 0);
});
