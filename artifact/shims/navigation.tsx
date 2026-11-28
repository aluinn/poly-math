// A tiny stand-in for next/navigation, using the URL hash (#learn, #review, #lesson-<id>).
// Artifacts can only use plain "#name" links, and "settings" is a reserved name, so it's "#preferences".
import { useSyncExternalStore } from "react";

export function pathToHash(path: string): string {
  if (path === "/" || path === "") return "#learn";
  if (path === "/settings") return "#preferences";
  if (path.startsWith("/lesson/")) return "#lesson-" + path.slice("/lesson/".length);
  return "#" + path.replace(/^\//, "");
}

export function hashToPath(hash: string): string {
  const h = hash.replace(/^#/, "");
  if (!h || h === "learn") return "/";
  if (h === "preferences") return "/settings";
  if (h.startsWith("lesson-")) return "/lesson/" + h.slice("lesson-".length);
  return "/" + h;
}

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export function usePathname(): string {
  return useSyncExternalStore(subscribe, () => hashToPath(window.location.hash), () => "/");
}

export function useRouter() {
  return {
    push: (path: string) => {
      window.location.hash = pathToHash(path);
    },
    replace: (path: string) => {
      window.location.replace(pathToHash(path));
    },
    back: () => window.history.back(),
  };
}
