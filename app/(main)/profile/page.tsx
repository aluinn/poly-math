"use client";

import { SUBJECTS, pathFor, totalLessons } from "@/lib/content";
import { useStore } from "@/lib/store";
import { liveStreak } from "@/lib/progress";
import { RadarChart } from "@/components/RadarChart";
import { StreakCalendar } from "@/components/StreakCalendar";

export default function ProfilePage() {
  const { progress, today, ready } = useStore();
  const subjects = SUBJECTS.filter((s) => totalLessons(s.id) > 0);

  // Mastery = share of the subject's lessons completed, weighted by your best score on each.
  const mastery = (id: (typeof SUBJECTS)[number]["id"]) => {
    const refs = pathFor(id);
    if (!refs.length) return 0;
    const sum = refs.reduce((t, r) => t + (progress.lessons[r.lesson.id]?.bestScore ?? 0), 0);
    return sum / refs.length;
  };
  const completed = Object.keys(progress.lessons).length;
  const maxXp = Math.max(1, ...subjects.map((s) => progress.xpBySubject[s.id] ?? 0));

  if (!ready) return <div className="py-20" />;

  return (
    <div>
      <header className="pb-6 pt-6 lg:pt-10">
        <h1 className="font-serif text-3xl font-bold">Your profile</h1>
        <p className="text-muted">{completed === 0 ? "Finish a lesson to start filling in your map." : "How your education is shaping up."}</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon="🔥" value={liveStreak(progress, today)} label="Day streak" />
        <Stat icon="🏆" value={progress.streak.longest} label="Longest streak" />
        <Stat icon="⚡" value={progress.xp} label="Total XP" />
        <Stat icon="📚" value={completed} label="Lessons done" />
      </div>

     <div className="lg:grid lg:grid-cols-2 lg:gap-6">
      <section className="card mt-6 p-5">
        <h2 className="font-serif text-xl font-bold">Knowledge map</h2>
        <p className="mb-2 text-sm text-muted">Further out means more mastered. Accuracy counts, not just completion.</p>
        <RadarChart
          data={SUBJECTS.map((s) => ({ label: s.name.replace("Mathematics", "Maths"), icon: s.icon, color: s.color, value: mastery(s.id) }))}
        />
      </section>

      <section className="card mt-6 p-5">
        <h2 className="mb-4 font-serif text-xl font-bold">Streak calendar</h2>
        <StreakCalendar progress={progress} today={today} />
        <p className="mt-2 text-xs text-muted">
          🧊 {progress.freezes} streak {progress.freezes === 1 ? "freeze" : "freezes"} banked. You earn one every 7 days of streak (max 2).
        </p>
      </section>

      <section className="card mt-6 p-5 lg:col-span-2">
        <h2 className="mb-4 font-serif text-xl font-bold">XP by subject</h2>
        <div className="space-y-4">
          {subjects.map((s) => {
            const xp = progress.xpBySubject[s.id] ?? 0;
            return (
              <div key={s.id}>
                <div className="mb-1 flex justify-between text-sm font-bold">
                  <span>
                    {s.icon} {s.name}
                  </span>
                  <span className="text-muted">{xp} XP</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-surface2">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(xp / maxXp) * 100}%`, background: s.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
     </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <div className="card p-4">
      <p className="font-serif text-3xl font-bold">
        <span className="mr-1.5 text-2xl">{icon}</span>
        {value}
      </p>
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}
