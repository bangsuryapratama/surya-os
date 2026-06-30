"use client";

import { useApi } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, Stat } from "@/components/ui";
import { formatIDR, shortDate } from "@/lib/format";
import { CalendarCheck, Trophy, AlertTriangle, Ban, Compass } from "lucide-react";

type Review = {
  period: { from: string; to: string };
  metrics: {
    recovery: number;
    recoveryDelta: number;
    sleep: number;
    energy: number;
    habitDone: number;
    habitTarget: number;
    learningHours: number;
    learningDelta: number;
    cashFlow: number;
  };
  wins: string[];
  problems: string[];
  blockers: string[];
  priorities: string[];
};

function List({ items, icon, color, title }: { items: string[]; icon: React.ReactNode; color: string; title: string }) {
  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
        <span style={{ color }}>{icon}</span> {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Tidak ada catatan.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              {i}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function ReviewPage() {
  const { data, loading } = useApi<Review>("/api/review");
  if (loading || !data) return <Spinner />;
  const m = data.metrics;

  return (
    <div>
      <SectionHeader
        title="Weekly Review"
        subtitle={`Analisis otomatis ${shortDate(data.period.from)} – ${shortDate(data.period.to)}`}
        icon={<CalendarCheck className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Recovery" value={`${m.recovery}`} sub={`${m.recoveryDelta >= 0 ? "▲" : "▼"} ${Math.abs(m.recoveryDelta)} vs lalu`} accent={m.recoveryDelta >= 0 ? "#34d399" : "#f87171"} />
        <Stat label="Tidur" value={`${m.sleep} jam`} accent="#38bdf8" />
        <Stat label="Habit" value={`${m.habitDone}/${m.habitTarget}`} accent="#a78bfa" />
        <Stat label="Belajar" value={`${m.learningHours} jam`} sub={`${m.learningDelta >= 0 ? "+" : ""}${m.learningDelta} vs lalu`} accent="#fbbf24" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <List title="Kemenangan Minggu Ini" items={data.wins} icon={<Trophy className="h-4 w-4" />} color="#34d399" />
        <List title="Masalah Utama" items={data.problems} icon={<AlertTriangle className="h-4 w-4" />} color="#fb923c" />
        <List title="Faktor Penghambat" items={data.blockers} icon={<Ban className="h-4 w-4" />} color="#f87171" />
        <List title="Prioritas Minggu Depan" items={data.priorities} icon={<Compass className="h-4 w-4" />} color="#6366f1" />
      </div>

      <Card className="mt-5">
        <p className="text-sm text-slate-400">
          Cash flow minggu ini:{" "}
          <span className={`font-semibold ${m.cashFlow >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{formatIDR(m.cashFlow)}</span>
          {" · "}Energi rata-rata <span className="font-semibold text-white">{m.energy}/10</span>
        </p>
      </Card>
    </div>
  );
}
