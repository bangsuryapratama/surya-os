"use client";

import { useState } from "react";
import { postJSON } from "@/lib/useApi";
import { Card, SectionHeader, ScoreRing, Badge } from "@/components/ui";
import { modeRecommendation, type Mode } from "@/lib/scores";
import { todayISO } from "@/lib/format";
import { ClipboardCheck, Moon, Sun, Zap } from "lucide-react";

type Result = { recovery: number; mode: Mode };

function Slider({
  label,
  value,
  setValue,
  min = 1,
  max = 10,
  step = 1,
  hint,
}: {
  label: string;
  value: number;
  setValue: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm text-slate-300">{label}</label>
        <span className="text-sm font-semibold text-white">{value}{hint}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full accent-indigo-500"
      />
    </div>
  );
}

export default function CheckIn() {
  const [form, setForm] = useState({
    date: todayISO(),
    sleepTime: "23:00",
    wakeTime: "06:30",
    sleepHours: 7,
    sleepQuality: 7,
    energy: 7,
    mood: 7,
    body: 7,
    stress: 4,
    water: 2,
    weight: 64,
    activityMinutes: 20,
    mainFocus: "",
  });
  const [result, setResult] = useState<Result | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    setSaving(true);
    try {
      const res = await postJSON("/api/checkins", form);
      setResult({ recovery: res.recovery, mode: res.mode });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <SectionHeader
        title="Daily Check-In"
        subtitle="Input kondisi harian — sistem menghitung recovery & mode optimalmu."
        icon={<ClipboardCheck className="h-5 w-5" />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
              <Moon className="h-4 w-4 text-indigo-300" /> Tidur & Bangun
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm text-slate-300">Jam tidur</label>
                <input type="time" value={form.sleepTime} onChange={(e) => set("sleepTime", e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-slate-300">Jam bangun</label>
                <input type="time" value={form.wakeTime} onChange={(e) => set("wakeTime", e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Slider label="Durasi tidur" value={form.sleepHours} setValue={(v) => set("sleepHours", v)} min={0} max={12} step={0.5} hint=" jam" />
              <Slider label="Kualitas tidur" value={form.sleepQuality} setValue={(v) => set("sleepQuality", v)} />
            </div>
          </Card>

          <Card>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
              <Zap className="h-4 w-4 text-amber-300" /> Kondisi Diri
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Slider label="Energi" value={form.energy} setValue={(v) => set("energy", v)} />
              <Slider label="Mood" value={form.mood} setValue={(v) => set("mood", v)} />
              <Slider label="Kondisi tubuh" value={form.body} setValue={(v) => set("body", v)} />
              <Slider label="Tingkat stres" value={form.stress} setValue={(v) => set("stress", v)} />
            </div>
          </Card>

          <Card>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
              <Sun className="h-4 w-4 text-emerald-300" /> Aktivitas & Fokus
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Slider label="Konsumsi air" value={form.water} setValue={(v) => set("water", v)} min={0} max={5} step={0.1} hint=" L" />
              <Slider label="Aktivitas fisik" value={form.activityMinutes} setValue={(v) => set("activityMinutes", v)} min={0} max={120} step={5} hint=" mnt" />
              <Slider label="Berat badan" value={form.weight} setValue={(v) => set("weight", v)} min={40} max={120} step={0.1} hint=" kg" />
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-sm text-slate-300">Fokus utama hari ini</label>
              <input value={form.mainFocus} onChange={(e) => set("mainFocus", e.target.value)} placeholder="cth. Selesaikan modul auth KForLife" className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            </div>
            <button onClick={submit} disabled={saving} className="mt-5 w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50">
              {saving ? "Menghitung…" : "Simpan Check-In"}
            </button>
          </Card>
        </div>

        <div>
          <Card className="sticky top-20 text-center glow">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Status Hari Ini</p>
            {result ? (
              <>
                <div className="flex justify-center">
                  <ScoreRing value={result.recovery} size={150} big label="recovery" />
                </div>
                <div className="mt-4">
                  <Badge tone="default">{result.mode}</Badge>
                </div>
                <ul className="mt-5 space-y-2 text-left">
                  {modeRecommendation(result.mode).map((r) => (
                    <li key={r} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="py-10 text-sm text-slate-400">
                Isi form & simpan untuk melihat tingkat recovery, mode, dan rekomendasi aktivitas hari ini.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
