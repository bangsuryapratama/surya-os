"use client";

import { useState } from "react";
import { useApi, postJSON } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, Stat, ProgressBar } from "@/components/ui";
import type { Skill, SkillLog } from "@/db/schema";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { Code2, GraduationCap, Plus } from "lucide-react";

type SkillsData = { skills: Skill[]; logs: SkillLog[] };

export default function Career() {
  const { data, loading, refetch } = useApi<SkillsData>("/api/skills");
  const [logFor, setLogFor] = useState<number | null>(null);
  const [hours, setHours] = useState("1");

  if (loading || !data) return <Spinner />;
  const { skills, logs } = data;

  const totalHours = skills.reduce((a, s) => a + s.hours, 0);
  const avgLevel = skills.length ? Math.round(skills.reduce((a, s) => a + s.level, 0) / skills.length) : 0;
  const hours30 = logs.reduce((a, l) => a + l.hours, 0);
  const weakest = [...skills].sort((a, b) => a.level / a.targetLevel - b.level / b.targetLevel)[0];

  const radarData = skills.map((s) => ({ skill: s.name, level: s.level, target: s.targetLevel }));

  async function logSession(id: number) {
    await postJSON("/api/skills", { skillId: id, hours: Number(hours) });
    setLogFor(null);
    setHours("1");
    refetch();
  }

  function levelLabel(lvl: number) {
    if (lvl >= 80) return "Advanced";
    if (lvl >= 55) return "Intermediate";
    if (lvl >= 30) return "Beginner+";
    return "Beginner";
  }

  return (
    <div>
      <SectionHeader
        title="Developer Career Center"
        subtitle="Tracking skill, jam belajar, level & roadmap menuju Software Engineer."
        icon={<Code2 className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total jam belajar" value={`${totalHours.toFixed(0)} jam`} accent="#38bdf8" />
        <Stat label="Level rata-rata" value={`${avgLevel}/100`} accent="#a78bfa" />
        <Stat label="Jam (30 hari)" value={`${hours30.toFixed(1)} jam`} accent="#34d399" />
        <Stat label="Paling tertinggal" value={weakest?.name ?? "-"} accent="#f87171" sub={weakest ? `Lvl ${weakest.level}` : ""} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h3 className="mb-3 font-semibold text-white">Peta Skill</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#1e2740" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="target" stroke="#475569" fill="#475569" fillOpacity={0.1} name="Target" />
                <Radar dataKey="level" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} name="Level" />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-3 lg:col-span-2">
          {skills.map((s) => (
            <Card key={s.id} className="!p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                  <div>
                    <p className="font-medium text-white">{s.name}</p>
                    <p className="text-xs text-slate-500">{levelLabel(s.level)} · {s.hours.toFixed(0)} jam · {s.roadmap}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-white">{s.level}<span className="text-slate-500">/{s.targetLevel}</span></span>
                  <button onClick={() => setLogFor(logFor === s.id ? null : s.id)} className="rounded-md border border-white/10 px-2 py-1 text-xs text-slate-300 hover:border-indigo-500/40 hover:text-white">
                    <Plus className="inline h-3 w-3" /> Jam
                  </button>
                </div>
              </div>
              <ProgressBar value={(s.level / s.targetLevel) * 100} color={s.color} className="mt-3" />
              {logFor === s.id && (
                <div className="mt-3 flex items-center gap-2">
                  <input type="number" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} className="w-24 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-white outline-none focus:border-indigo-500" />
                  <span className="text-sm text-slate-400">jam belajar</span>
                  <button onClick={() => logSession(s.id)} className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-400">Catat</button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      <Card className="mt-6">
        <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
          <GraduationCap className="h-4 w-4 text-emerald-300" /> Roadmap & Milestone
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.id} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
              <p className="text-sm font-medium text-white">{s.name}</p>
              <p className="mt-1 text-xs text-slate-400">Next: {s.roadmap}</p>
              <p className="mt-1 text-xs text-slate-500">Target level {s.targetLevel} · sisa {Math.max(0, s.targetLevel - s.level)} poin</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
