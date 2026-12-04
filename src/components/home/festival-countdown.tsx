"use client";
import { useSyncExternalStore } from "react";

/** Counts down to the next 1 January (Cairo time) — the festival's yearly start. */
function nextFestival(now: Date) {
  const year = now.getUTCMonth() === 0 ? now.getUTCFullYear() : now.getUTCFullYear() + 1;
  return new Date(`${year}-01-01T00:00:00+02:00`);
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

const subscribeEverySecond = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const currentSecond = () => Math.floor(Date.now() / 1000);

export function FestivalCountdown() {
  const second = useSyncExternalStore(subscribeEverySecond, currentSecond, () => null);
  const now = second == null ? null : new Date(second * 1000);

  const inJanuary = now?.getUTCMonth() === 0;
  const p = now ? parts(nextFestival(now).getTime() - now.getTime()) : null;

  return (
    <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm">
      {inJanuary ? (
        <p className="text-center text-2xl font-bold">المهرجان شغال دلوقتي!</p>
      ) : (
        <>
          <p className="mb-3 text-center text-sm text-white/80">المهرجان يبدأ أول يناير — فاضل</p>
          <div className="grid grid-cols-4 gap-2 text-center" aria-live="off">
            {(
              [
                ["days", "يوم"],
                ["hours", "ساعة"],
                ["minutes", "دقيقة"],
                ["seconds", "ثانية"],
              ] as const
            ).map(([k, label]) => (
              <div key={k} className="rounded-xl bg-ink-950/30 py-3">
                <span className="num block text-2xl font-bold sm:text-3xl">{p ? String(p[k]).padStart(2, "0") : "--"}</span>
                <span className="text-xs text-white/70">{label}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
