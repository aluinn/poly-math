import { SUBJECTS } from "@/lib/content";

/** The Polymath mark: a ring of 8 segments (one per subject) around a bold "P". Same drawing as scripts/make-icons.mjs. */
export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  const R = 38;
  const STROKE = 11;
  const GAP = 5;
  const n = SUBJECTS.length;
  const cap = (STROKE / 2 / R) * (180 / Math.PI);
  const span = 360 / n - GAP - cap * 2;
  const pt = (deg: number) => [50 + R * Math.cos((deg * Math.PI) / 180), 50 + R * Math.sin((deg * Math.PI) / 180)];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      {SUBJECTS.map((s, i) => {
        const mid = -90 + (i + 0.5) * (360 / n);
        const [x1, y1] = pt(mid - span / 2);
        const [x2, y2] = pt(mid + span / 2);
        return (
          <path
            key={s.id}
            d={`M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`}
            stroke={s.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
      <path d="M43 69V31H53a10.5 10.5 0 0 1 0 21H43" stroke="var(--text)" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark size={42} />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.7rem] font-bold tracking-tight">Polymath</span>
        <span className="mt-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.22em] text-muted">Daily learning</span>
      </span>
    </span>
  );
}
