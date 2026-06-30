"use client";

import { useApi } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, Stat } from "@/components/ui";
import { shortDate } from "@/lib/format";
import type { CheckIn } from "@/db/schema";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { HeartPulse, Lightbulb } from "lucide-react";

export default function Health() {
  const { data, loading } = useApi<CheckIn[]>("/api/checkins");
  if (loading || !data) return <Spinner />;

  const rows = [...data].reverse();
  const last7 = rows.slice(-7);
  const avg = (sel: (c: CheckIn) => number) =>
    last7.length ? last7.reduce((a, c) => a + sel(c), 0) / last7.length : 0;

  const avgSleep = avg((c) => c.sleepHours);
  const avgEnergy = avg((c) => c.energy);
  const avgWater = avg((c) => c.water);
  const avgStress = avg((c) => c.stress);
  const weights = rows.filter((c) => c.weight != null);
  const weightDelta =
    weights.length >= 2 ? (weights[weights.length - 1].weight! - weights[0].weight!) : 0;

  // Insights
  const insights: string[] = [];
  const lowEnergyDays = last7.filter((c) => c.energy <= 4);
  if (lowEnergyDays.length > 0) {
    const avgSleepLow = lowEnergyDays.reduce((a, c) => a + c.sleepHours, 0) / lowEnergyDays.length;
    insights.push(`Energi turun pada ${lowEnergyDays.length} hari — rata-rata tidur hanya ${avgSleepLow.toFixed(1)} jam di hari itu.`);
  }
  if (avgSleep < 7) insights.push(`Tidur rata-rata ${avgSleep.toFixed(1)} jam, di bawah target 7-8 jam. Ini faktor utama recovery.`);
  else insights.push(`Tidur sehat (${avgSleep.toFixed(1)} jam) — pendorong recovery utamamu minggu ini.`);
  if (avgWater < 2) insights.push(`Konsumsi air ${avgWater.toFixed(1)}L masih kurang dari 2.5L/hari.`);
  if (avgStress >= 6) insights.push(`Tingkat stres tinggi (${avgStress.toFixed(1)}/10) berkorelasi dengan kualitas tidur menurun.`);

  const chartData = rows.map((c) => ({
    date: c.date,
    sleep: c.sleepHours,
    energy: c.energy,
    water: c.water,
    weight: c.weight,
    recovery: c.recovery,
  }));

  return (
    <div>
      <SectionHeader
        title="Health Center"
        subtitle="Tidur, energi, berat badan, aktivitas & hidrasi."
        icon={<HeartPulse className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Tidur rata-rata" value={`${avgSleep.toFixed(1)} jam`} accent="#34d399" sub="7 hari terakhir" />
        <Stat label="Energi rata-rata" value={`${avgEnergy.toFixed(1)}/10`} accent="#38bdf8" />
        <Stat label="Hidrasi" value={`${avgWater.toFixed(1)} L`} accent="#60a5fa" />
        <Stat label="Δ Berat badan" value={`${weightDelta >= 0 ? "+" : ""}${weightDelta.toFixed(1)} kg`} accent={weightDelta <= 0 ? "#34d399" : "#fbbf24"} sub="30 hari" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold text-white">Tren Tidur & Recovery</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="hs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2740" vertical={false} />
                <XAxis dataKey="date" tickFormatter={shortDate} stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} width={28} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2740", borderRadius: 12, fontSize: 12 }} labelFormatter={(v) => shortDate(String(v))} />
                <Area type="monotone" dataKey="recovery" stroke="#6366f1" fill="url(#hs)" strokeWidth={2} name="Recovery" />
                <Line type="monotone" dataKey="sleep" stroke="#34d399" strokeWidth={2} dot={false} name="Tidur (jam)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 font-semibold text-white">Energi Harian</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2740" vertical={false} />
                <XAxis dataKey="date" tickFormatter={shortDate} stroke="#475569" fontSize={11} />
                <YAxis domain={[0, 10]} stroke="#475569" fontSize={11} width={28} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2740", borderRadius: 12, fontSize: 12 }} labelFormatter={(v) => shortDate(String(v))} />
                <Bar dataKey="energy" fill="#38bdf8" radius={[4, 4, 0, 0]} name="Energi" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 font-semibold text-white">Tren Berat Badan</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.filter((d) => d.weight != null)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2740" vertical={false} />
                <XAxis dataKey="date" tickFormatter={shortDate} stroke="#475569" fontSize={11} />
                <YAxis domain={["dataMin - 1", "dataMax + 1"]} stroke="#475569" fontSize={11} width={34} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2740", borderRadius: 12, fontSize: 12 }} labelFormatter={(v) => shortDate(String(v))} />
                <Line type="monotone" dataKey="weight" stroke="#fbbf24" strokeWidth={2} dot={false} name="Berat (kg)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
            <Lightbulb className="h-4 w-4 text-amber-300" /> Insight Kesehatan
          </h3>
          <ul className="space-y-3">
            {insights.map((i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg border border-white/5 bg-white/[0.02] p-3 text-sm text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                {i}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
