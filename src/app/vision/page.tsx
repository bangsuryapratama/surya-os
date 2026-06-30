"use client";

import { useApi, postJSON } from "@/lib/useApi";
import { Card, SectionHeader, Spinner } from "@/components/ui";
import type { Vision } from "@/db/schema";
import { Telescope, Briefcase, Wallet, HeartPulse, Sparkles, Check } from "lucide-react";

const catMeta: Record<string, { label: string; icon: typeof Briefcase; color: string }> = {
  career: { label: "Karier", icon: Briefcase, color: "#38bdf8" },
  finance: { label: "Finansial", icon: Wallet, color: "#fbbf24" },
  health: { label: "Kesehatan", icon: HeartPulse, color: "#34d399" },
  life: { label: "Kehidupan", icon: Sparkles, color: "#a78bfa" },
};

export default function VisionPage() {
  const { data, loading, refetch } = useApi<Vision[]>("/api/visions");
  if (loading || !data) return <Spinner />;

  const ages = [20, 25, 30];
  const total = data.length;
  const achieved = data.filter((v) => v.achieved).length;

  async function toggle(v: Vision) {
    await postJSON("/api/visions", { id: v.id, achieved: !v.achieved }, "PATCH");
    refetch();
  }

  return (
    <div>
      <SectionHeader
        title="Future Vision"
        subtitle={`Visualisasi target di usia 20, 25 & 30. ${achieved}/${total} milestone tercapai.`}
        icon={<Telescope className="h-5 w-5" />}
      />

      <div className="space-y-8">
        {ages.map((age) => {
          const items = data.filter((v) => v.age === age);
          const done = items.filter((v) => v.achieved).length;
          return (
            <div key={age}>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 font-bold text-white">
                  {age}
                </div>
                <div>
                  <h2 className="font-semibold text-white">Usia {age}</h2>
                  <p className="text-xs text-slate-400">{done}/{items.length} target tercapai</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((v) => {
                  const meta = catMeta[v.category];
                  const Icon = meta.icon;
                  return (
                    <Card key={v.id} className={`!p-4 transition ${v.achieved ? "border-emerald-500/30" : ""}`}>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}22`, color: meta.color }}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <button
                          onClick={() => toggle(v)}
                          className="flex h-6 w-6 items-center justify-center rounded-full border transition"
                          style={{ backgroundColor: v.achieved ? "#34d399" : "transparent", borderColor: v.achieved ? "#34d399" : "#283250" }}
                        >
                          {v.achieved && <Check className="h-3.5 w-3.5 text-white" />}
                        </button>
                      </div>
                      <p className="text-[10px] uppercase tracking-wide" style={{ color: meta.color }}>{meta.label}</p>
                      <p className="mt-0.5 text-sm font-medium text-white">{v.title}</p>
                      {v.description && <p className="mt-1 text-xs text-slate-400">{v.description}</p>}
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
