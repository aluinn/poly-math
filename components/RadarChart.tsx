"use client";

import { motion } from "framer-motion";

export interface RadarPoint {
  label: string;
  icon: string;
  value: number; // 0..1
  color: string;
}

/** An 8-sided "knowledge map". Each spoke is a subject; further out = more mastered. */
export function RadarChart({ data }: { data: RadarPoint[] }) {
  const W = 340;
  const H = 330;
  const cx = W / 2;
  const cy = H / 2;
  const R = 108;
  const n = data.length;
  const angle = (i: number) => (i / n) * Math.PI * 2 - Math.PI / 2;
  const pt = (i: number, f: number) => [cx + R * f * Math.cos(angle(i)), cy + R * f * Math.sin(angle(i))] as const;
  const poly = (f: (i: number) => number) =>
    data.map((_, i) => pt(i, f(i)).map((v) => v.toFixed(1)).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-sm" role="img" aria-label="Knowledge map across the eight subjects">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={poly(() => f)} fill="none" stroke="var(--line)" strokeWidth={1.5} />
      ))}
      {data.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeWidth={1.5} />;
      })}
      <motion.g
        initial={{ scale: 0.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 90, damping: 16 }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      >
        <polygon
          points={poly((i) => Math.max(0.04, data[i].value))}
          fill="#a78bfa"
          fillOpacity={0.28}
          stroke="#a78bfa"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {data.map((d, i) => {
          const [x, y] = pt(i, Math.max(0.04, d.value));
          return <circle key={i} cx={x} cy={y} r={5} fill={d.color} stroke="var(--bg)" strokeWidth={2} />;
        })}
      </motion.g>
      {data.map((d, i) => {
        const [x, y] = pt(i, 1.27);
        return (
          <g key={d.label} textAnchor="middle">
            <text x={x} y={y - 2} fontSize={17} fill="var(--text)">
              {d.icon}
            </text>
            <text x={x} y={y + 14} fontSize={10.5} fontWeight={700} fill="var(--muted)">
              {d.label}
            </text>
            <text x={x} y={y + 26} fontSize={10.5} fontWeight={800} fill={d.value > 0 ? d.color : "var(--muted)"}>
              {Math.round(d.value * 100)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
