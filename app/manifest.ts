import type { MetadataRoute } from "next";

// This file is what lets browsers offer "Install" / "Add to Home Screen".
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Polymath",
    short_name: "Polymath",
    description: "Short daily lessons that make you measurably more educated.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#111214",
    theme_color: "#111214",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Daily Review", url: "/review", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] }],
  };
}
