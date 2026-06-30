"use client";

import { useApi, postJSON } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, Stat } from "@/components/ui";
import type { Habit, HabitLog } from "@/db/schema";
import { dateISO, weekdayShort, todayISO } from "@/lib/format";
import { Repeat, Flame, Check } from "lucide-react";

type HabitsData = { habits: Habit[]; logs: HabitLog[] };

function lastNDays(n: number) {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(dateISO(d));
  }
  return days;
}

export default function Habits() {
  const { data, loading, refetch } = useApi<HabitsData>("/api/habits");
  if (loading || !data) return <Spinner />;
  const { habits, logs } = data;

  const days = lastNDays(14);
  const today = todayISO();

  function doneSet(habitId: number) {
    return new Set(logs.filter((l) => l.habitId === habitId && l.completed).map((l) => l.date));
  }

  function streak(habitId: number) {
    const set = doneSet(habitId);
    let s = 0;
    for (let i = 0; ; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (set.has(dateISO(d))) s++;
      else break;
    }
    return s;
  }

  function completionRate(habitId: number) {
    const set = doneSet(habitId);
    const done = days.filter((d) => set.has(d)).length;
    return Math.round((done / days.length) * 100);
  }

  async function toggle(habitId: number, date: string) {
    await postJSON("/api/habits", { habitId, date });
    refetch();
  }

  const totalToday = habits.filter((h) => doneSet(h.id).has(today)).length;
  const avgCompletion = habits.length ? Math.round(habits.reduce((a, h) => a + completionRate(h.id), 0) / habits.length) : 0;
  const bestStreak = habits.reduce((m, h) => Math.max(m, streak(h.id)), 0);

  return (
    <div>
      <SectionHeader
        title="Habit Center"
        subtitle="Streak, completion rate & konsistensi kebiasaan inti."
        icon={<Repeat className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Stat label="Selesai hari ini" value={`${totalToday}/${habits.length}`} accent="#34d399" />
        <Stat label="Completion (14h)" value={`${avgCompletion}%`} accent="#a78bfa" />
        <Stat label="Streak terbaik" value={`${bestStreak} hari`} accent="#fb923c" />
      </div>

      <Card className="!p-0 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-slate-500">
              <th className="px-4 py-3 text-left font-medium">Habit</th>
              {days.map((d) => (
                <th key={d} className={`px-1 py-3 text-center text-[10px] font-medium ${d === today ? "text-indigo-300" : ""}`}>
                  {weekdayShort(d)}<br />
                  <span className="text-slate-600">{d.slice(8)}</span>
                </th>
              ))}
              <th className="px-3 py-3 text-center font-medium">🔥</th>
              <th className="px-3 py-3 text-center font-medium">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {habits.map((h) => {
              const set = doneSet(h.id);
              return (
                <tr key={h.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: h.color }} />
                      <span className="font-medium text-white">{h.name}</span>
                    </div>
                  </td>
                  {days.map((d) => {
                    const done = set.has(d);
                    return (
                      <td key={d} className="px-1 py-2 text-center">
                        <button
                          onClick={() => toggle(h.id, d)}
                          className="mx-auto flex h-7 w-7 items-center justify-center rounded-md border transition"
                          style={{
                            backgroundColor: done ? h.color : "transparent",
                            borderColor: done ? h.color : "#283250",
                          }}
                        >
                          {done && <Check className="h-3.5 w-3.5 text-white" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-orange-300">
                      <Flame className="h-3 w-3" /> {streak(h.id)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center font-semibold text-white">{completionRate(h.id)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <p className="mt-3 text-xs text-slate-500">Klik kotak untuk menandai habit selesai/batal. Kolom terakhir: streak & completion rate 14 hari.</p>
    </div>
  );
}
