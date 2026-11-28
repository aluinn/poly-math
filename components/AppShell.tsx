"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { dueReviewIds } from "@/lib/review";
import { Icon } from "./ui";

const NAV = [
  { href: "/", label: "Learn", icon: "path" },
  { href: "/review", label: "Review", icon: "review" },
  { href: "/profile", label: "Profile", icon: "profile" },
  { href: "/settings", label: "Settings", icon: "settings" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { progress, today, ready, fx } = useStore();
  const due = ready ? dueReviewIds(progress, today).length : 0;

  const items = NAV.map((n) => {
    const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
    return { ...n, active };
  });

  return (
    <div className="min-h-dvh md:pl-60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r-2 border-line bg-bg p-5 md:flex">
        <Link href="/" className="mb-8 mt-2 block font-serif text-3xl font-bold tracking-tight">
          Poly<span className="text-[#a78bfa]">math</span>
        </Link>
        <nav className="flex flex-col gap-1.5">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-wider transition-colors ${
                n.active ? "border-[#a78bfa] bg-[#a78bfa]/10 text-[#a78bfa]" : "border-transparent text-muted hover:bg-surface"
              }`}
            >
              <Icon name={n.icon} className="h-6 w-6" />
              {n.label}
              {n.href === "/review" && due > 0 && (
                <span className="ml-auto rounded-full bg-bad px-2 py-0.5 text-xs text-white">{due}</span>
              )}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Solid strip behind the iPhone status bar / notch, so scrolled content never shows through it */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-bg md:hidden" style={{ height: "env(safe-area-inset-top)" }} />
      <main className="mx-auto w-full max-w-xl px-4 pb-32 pt-safe md:max-w-2xl md:pb-12 lg:max-w-5xl">{children}</main>

      {/* Mobile tab bar */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-bg/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => fx("tap")}
              className={`relative flex flex-col items-center gap-1 py-2.5 text-[0.65rem] font-extrabold uppercase tracking-wider active:scale-95 ${
                n.active ? "text-[#a78bfa]" : "text-muted"
              }`}
            >
              <Icon name={n.icon} className="h-6 w-6" />
              {n.label}
              {n.href === "/review" && due > 0 && (
                <span className="absolute right-[22%] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[0.6rem] text-white">
                  {due}
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
