"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { Card, ScoreRing, Spinner, ProgressBar, Badge } from "@/components/ui";
import { formatIDR, shortDate } from "@/lib/format";
import { modeRecommendation, type Mode } from "@/lib/scores";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Activity,
  HeartPulse,
  Code2,
  Wallet,
  Target,
  TrendingUp,
  TrendingDown,
  Zap,
  ArrowRight,
  Database,
} from "lucide-react";
import SeedButton from "@/components/SeedButton";

type Overview = {
  scores: { life: number; health: number; career: number; finance: number; discipline: number };
  fin: { savingsRate: number; monthlySaving: number; cashFlow: number; emergencyMonths: number };
  trend: { date: string; recovery: number; energy: number; mood: number; sleep: number }[];
  today: { mode: string; mainFocus: string | null; recovery: number; energy: number } | null;
  counts: { activeProjects: number; habits: number; skills: number; learningDays: number; checkinDays: number };
};

const ranges = [
  { key: "7", label: "Harian" },
  { key: "14", label: "Mingguan" },
  { key: "30", label: "Bulanan" },
];

export default function Dashboard() {
  const { data, loading, error } = useApi<Overview>("/api/overview");
  const [range, setRange] = useState("14");
  const [autoSeeding, setAutoSeeding] = useState(false);

  // Auto-seed if database is empty (so production feels alive)
  useEffect(() => {
    async function autoSeed() {
      if (!loading && data && data.scores.life === 0 && data.counts.checkinDays === 0) {
        setAutoSeeding(true);
        await fetch("/api/seed", { method: "POST" });
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    }
    autoSeed();
  }, [loading, data]);

  if (loading || autoSeeding) return <Spinner />;
  if (error) return (
    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
      <p className="text-rose-300">Gagal terhubung ke database.</p>
      <p className="mt-2 text-sm text-slate-400">Pastikan <code className="rounded bg-black/30 px-1.5 py-0.5">DATABASE_URL</code> sudah diset di Vercel.</p>
    </div>
  );

  const { scores, fin, trend, today, counts } = data!;
  const sliced = trend.slice(-parseInt(range));
  const firstRec = sliced[0]?.recovery ?? 0;
  const lastRec = sliced[sliced.length - 1]?.recovery ?? 0;
  const recDelta = lastRec - firstRec;

  const pillars = [
    { label: "Health", value: scores.health, icon: HeartPulse, href: "/health", color: "#34d399" },
    { label: "Career", value: scores.career, icon: Code2, href: "/career", color: "#38bdf8" },
    { label: "Finance", value: scores.finance, icon: Wallet, href: "/finance", color: "#fbbf24" },
    { label: "Discipline", value: scores.discipline, icon: Activity, href: "/habits", color: "#a78bfa" },
  ];

  const mode = (today?.mode ?? "Build Mode") as Mode;
  const recs = modeRecommendation(mode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Mission Control</h1>
          <p className="text-sm text-slate-400">
            Sistem Operasi untuk Membangun Masa Depan — kondisimu hari ini, ringkas dan jujur.
          </p>
        </div>
        <SeedButton />
      </div>

      {/* Empty state hint */}
      {sliced.length === 0 && (
        <Card className="border-indigo-500/30 bg-indigo-500/5 text-center">
          <Database className="mx-auto h-8 w-8 text-indigo-300" />
          <p className="mt-3 font-medium text-white">Database masih kosong</p>
          <p className="mt-1 text-sm text-slate-400">Klik <b>Seed Demo Data</b> di atas untuk memuat 30 hari data contoh, atau langsung mulai dengan <Link href="/check-in" className="text-indigo-400 hover:underline">Daily Check-In</Link> pertama kamu.</p>
        </Card>
      )}

      {/* Top row: Life score + pillars */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center text-center glow">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Life Score
          </p>
          <ScoreRing value={scores.life} size={170} big label="dari 100" />
          <div className="mt-4 flex items-center gap-1.5 text-sm">
            {recDelta >= 0 ? (
              <span className="flex items-center gap-1 text-emerald-400">
                <TrendingUp className="h-4 w-4" /> Tren membaik
              </span>
            ) : (
              <span className="flex items-center gap-1 text-rose-400">
                <TrendingDown className="h-4 w-4" /> Tren menurun
              </span>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-5 lg:col-span-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Link key={p.label} href={p.href}>
                <Card className="h-full transition hover:border-indigo-500/40">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${p.color}22`, color: p.color }}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-600" />
                  </div>
                  <p className="mt-4 text-3xl font-bold text-white">{p.value}</p>
                  <p className="text-sm text-slate-400">{p.label} Score</p>
                  <ProgressBar value={p.value} color={p.color} className="mt-3" />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Trend chart */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">Tren Kondisi</h2>
            <p className="text-xs text-slate-400">Recovery, energi & mood dari waktu ke waktu</p>
          </div>
          <div className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
            {ranges.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`rounded-md px-3 py-1 text-xs transition ${
                  range === r.key ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sliced}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2740" vertical={false} />
              <XAxis dataKey="date" tickFormatter={shortDate} stroke="#475569" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#475569" fontSize={11} width={28} />
              <Tooltip
                contentStyle={{ background: "#0d1220", border: "1px solid #1e2740", borderRadius: 12, fontSize: 12 }}
                labelFormatter={(v) => shortDate(String(v))}
              />
              <Area type="monotone" dataKey="recovery" stroke="#6366f1" fill="url(#g1)" strokeWidth={2} name="Recovery" />
              <Area type="monotone" dataKey="energy" stroke="#34d399" fill="url(#g2)" strokeWidth={2} name="Energi" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Today's directive + quick stats */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-400" />
            <h2 className="font-semibold text-white">Mode Hari Ini</h2>
            <Badge tone="default">{mode}</Badge>
          </div>
          {today ? (
            <>
              <p className="text-sm text-slate-400">
                Fokus utama: <span className="text-slate-200">{today.mainFocus ?? "Belum diset"}</span>
                {" · "}Recovery <span className="text-slate-200">{today.recovery}</span>
              </p>
              <ul className="mt-4 space-y-2">
                {recs.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="text-sm text-slate-400">
              Belum ada check-in hari ini.{" "}
              <Link href="/check-in" className="text-indigo-400 hover:underline">
                Lakukan Daily Check-In →
              </Link>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-400" />
            <h2 className="font-semibold text-white">Ringkasan</h2>
          </div>
          <div className="space-y-3 text-sm">
            <Row label="Savings Rate" value={`${(fin.savingsRate * 100).toFixed(0)}%`} />
            <Row label="Menabung / bln" value={formatIDR(fin.monthlySaving)} />
            <Row label="Dana darurat" value={`${fin.emergencyMonths.toFixed(1)} bln`} />
            <Row label="Proyek aktif" value={`${counts.activeProjects}`} />
            <Row label="Belajar (7 hari)" value={`${counts.learningDays} hari`} />
            <Row label="Check-in (7 hari)" value={`${counts.checkinDays} hari`} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0">
      <span className="text-slate-400">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
