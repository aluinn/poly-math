"use client";

import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/ui";
import { EMBED } from "@/lib/embed";

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center gap-4 py-3 text-left">
      <span className="flex-1">
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span className={`relative h-8 w-14 flex-none rounded-full transition-colors ${on ? "bg-[#a78bfa]" : "bg-surface2"}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const { progress, updateSettings, resetProgress, exportBackup, importBackup, fx, ready } = useStore();
  const s = progress.settings;
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [paste, setPaste] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const say = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 5000);
  };

  function download() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `polymath-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(true, "Backup downloaded. Keep it somewhere safe.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportBackup());
      say(true, "Backup copied. Paste it into Notes or an email to yourself.");
    } catch {
      say(false, "Couldn’t copy — try Download instead.");
    }
  }

  function doImport(text: string) {
    try {
      importBackup(text);
      setPaste("");
      say(true, "Progress restored from backup.");
    } catch (e) {
      say(false, e instanceof Error ? e.message : "Import failed.");
    }
  }

  if (!ready) return <div className="py-20" />;

  return (
    <div className="mx-auto max-w-xl" style={{ ["--accent" as string]: "#a78bfa" }}>
      <header className="pb-4 pt-6 lg:pt-10">
        <h1 className="font-serif text-3xl font-bold">Settings</h1>
      </header>

      {msg && (
        <div
          role="status"
          className="card sticky top-3 z-20 mb-4 p-3 text-sm font-semibold"
          style={{ borderColor: msg.ok ? "var(--good)" : "var(--bad)" }}
        >
          {msg.text}
        </div>
      )}

      <section className="card p-5">
        <h2 className="font-serif text-xl font-bold">Daily goal</h2>
        <p className="mb-3 text-sm text-muted">One lesson is worth about 15–20 XP.</p>
        <div className="grid grid-cols-3 gap-3">
          {([5, 10, 20] as const).map((g) => (
            <button
              key={g}
              type="button"
              className="tile !justify-center !py-4 text-center"
              data-state={s.dailyGoal === g ? "selected" : undefined}
              onClick={() => {
                fx("tap");
                updateSettings({ dailyGoal: g });
              }}
            >
              <span>
                <span className="block font-serif text-2xl font-bold">{g}</span>
                <span className="block text-xs font-bold uppercase tracking-wider text-muted">
                  {g === 5 ? "Casual" : g === 10 ? "Regular" : "Serious"}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card mt-5 divide-y-2 divide-line px-5 py-2">
        <Toggle on={s.theme === "dark"} onChange={(v) => updateSettings({ theme: v ? "dark" : "light" })} label="Dark mode" hint="Easier on the eyes in the evening." />
        <Toggle
          on={s.sound}
          onChange={(v) => {
            updateSettings({ sound: v });
            if (v) setTimeout(() => fx("correct"), 50);
          }}
          label="Sound effects"
        />
        <Toggle on={s.haptics} onChange={(v) => updateSettings({ haptics: v })} label="Vibration" hint="Works on Android. iPhones don’t allow websites to vibrate." />
      </section>

      <section className="card mt-5 p-5">
        <h2 className="font-serif text-xl font-bold">Back up your progress</h2>
        <p className="mb-4 text-sm text-muted">
          Your progress lives only in this browser. {EMBED ? "Copy a backup now and then, and paste it somewhere safe" : "Download a backup now and then"} — and use it to move to a new phone or computer.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn btn-ghost" onClick={EMBED ? copy : download}>
            <Icon name="download" className="h-5 w-5" /> {EMBED ? "Copy backup" : "Export"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" className="h-5 w-5" /> Import
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) doImport(await f.text());
            e.target.value = "";
          }}
        />
        <details className="mt-4 text-sm" open={EMBED}>
          <summary className="cursor-pointer font-bold text-muted">Trouble with files? Use copy &amp; paste</summary>
          <div className="mt-3 space-y-3">
            <button type="button" className="btn btn-ghost w-full" onClick={copy}>
              Copy backup to clipboard
            </button>
            <textarea
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              placeholder="Paste a backup here…"
              rows={4}
              className="w-full rounded-xl border-2 border-line bg-surface2 p-3 font-mono text-base outline-none focus:border-[#a78bfa]"
            />
            <button type="button" className="btn btn-primary w-full" disabled={!paste.trim()} onClick={() => doImport(paste)}>
              Restore from pasted backup
            </button>
          </div>
        </details>
      </section>

      <section className="card mt-5 p-5">
        <h2 className="font-serif text-xl font-bold">Reset progress</h2>
        <p className="mb-4 text-sm text-muted">Erases XP, streak, completed lessons and your review queue. Your settings stay.</p>
        {!confirmReset ? (
          <button type="button" className="btn btn-ghost w-full !text-bad" onClick={() => setConfirmReset(true)}>
            Reset…
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-bold text-bad">This can’t be undone (unless you exported a backup). Are you sure?</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-bad"
                onClick={async () => {
                  await resetProgress();
                  setConfirmReset(false);
                  say(true, "Progress reset.");
                }}
              >
                Yes, reset
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="mt-8 text-center text-xs text-muted">Polymath v0.1 · progress stored on this device</p>
    </div>
  );
}
