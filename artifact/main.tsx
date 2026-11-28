// Entry point of the single-file build. It re-uses the real app's screens.
import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { LessonPlayer } from "@/components/LessonPlayer";
import HomePage from "@/app/(main)/page";
import ReviewPage from "@/app/(main)/review/page";
import ProfilePage from "@/app/(main)/profile/page";
import SettingsPage from "@/app/(main)/settings/page";
import { usePathname } from "./shims/navigation";

function App() {
  const path = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  if (path.startsWith("/lesson/")) return <LessonPlayer key={path} lessonId={path.slice("/lesson/".length)} />;

  const page =
    path === "/review" ? <ReviewPage /> : path === "/profile" ? <ProfilePage /> : path === "/settings" ? <SettingsPage /> : <HomePage />;
  return <AppShell>{page}</AppShell>;
}

document.body.dataset.pmTheme = "dark";
createRoot(document.getElementById("polymath-root")!).render(
  <StoreProvider>
    <App />
  </StoreProvider>,
);
