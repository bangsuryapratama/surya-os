"use client";

import { useState } from "react";
import { useApi, postJSON } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, ProgressBar, Badge } from "@/components/ui";
import type { Project } from "@/db/schema";
import { FolderKanban, Plus, ArrowRight, Flag } from "lucide-react";

const typeLabels: Record<string, string> = {
  product: "Produk",
  portfolio: "Portfolio",
  freelance: "Freelance",
  experiment: "Eksperimen",
};

export default function Projects() {
  const { data, loading, refetch } = useApi<Project[]>("/api/projects");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "experiment", description: "", priority: "medium", nextAction: "", progress: "0" });

  if (loading || !data) return <Spinner />;

  const order = { critical: 3, high: 2, medium: 1, low: 0 } as Record<string, number>;
  const sorted = [...data].sort((a, b) => order[b.priority] - order[a.priority]);

  async function add() {
    if (!form.name) return;
    await postJSON("/api/projects", { ...form, progress: Number(form.progress) });
    setForm({ name: "", type: "experiment", description: "", priority: "medium", nextAction: "", progress: "0" });
    setShowForm(false);
    refetch();
  }

  async function bump(p: Project, delta: number) {
    const progress = Math.max(0, Math.min(100, p.progress + delta));
    await postJSON("/api/projects", { id: p.id, progress, status: progress >= 100 ? "done" : p.status }, "PATCH");
    refetch();
  }

  async function cycleStatus(p: Project) {
    const next = p.status === "active" ? "paused" : p.status === "paused" ? "done" : "active";
    await postJSON("/api/projects", { id: p.id, status: next }, "PATCH");
    refetch();
  }

  return (
    <div>
      <SectionHeader
        title="Project Center"
        subtitle="KForLife, portfolio, freelance & eksperimen."
        icon={<FolderKanban className="h-5 w-5" />}
        action={
          <button onClick={() => setShowForm((v) => !v)} className="flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400">
            <Plus className="h-4 w-4" /> Proyek
          </button>
        }
      />

      {showForm && (
        <Card className="mb-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama proyek" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
              {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k} className="bg-slate-900">{v}</option>)}
            </select>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
              {["low", "medium", "high", "critical"].map((p) => <option key={p} value={p} className="bg-slate-900">{p}</option>)}
            </select>
            <input value={form.nextAction} onChange={(e) => setForm({ ...form, nextAction: e.target.value })} placeholder="Next action" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600 sm:col-span-2" />
          </div>
          <button onClick={add} className="mt-3 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400">Tambah Proyek</button>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((p) => (
          <Card key={p.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  <Badge tone={p.priority}>{p.priority}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{typeLabels[p.type]}</p>
              </div>
              <button onClick={() => cycleStatus(p)}>
                <Badge tone={p.status}>{p.status}</Badge>
              </button>
            </div>
            {p.description && <p className="mt-2 text-sm text-slate-400">{p.description}</p>}

            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={p.progress} color="#6366f1" />
              <span className="text-sm font-semibold text-white">{p.progress}%</span>
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => bump(p, -10)} className="rounded-md border border-white/10 px-2 py-0.5 text-xs text-slate-400 hover:text-white">-10%</button>
              <button onClick={() => bump(p, 10)} className="rounded-md border border-white/10 px-2 py-0.5 text-xs text-slate-400 hover:text-white">+10%</button>
            </div>

            {p.nextAction && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-sm">
                <Flag className="h-3.5 w-3.5 text-indigo-300" />
                <span className="text-slate-300">{p.nextAction}</span>
                <ArrowRight className="ml-auto h-3.5 w-3.5 text-indigo-300" />
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
