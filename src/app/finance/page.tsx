"use client";

import { useState } from "react";
import { useApi, postJSON } from "@/lib/useApi";
import { Card, SectionHeader, Spinner, Stat, ProgressBar } from "@/components/ui";
import { formatIDR, todayISO } from "@/lib/format";
import { projectSavings } from "@/lib/scores";
import type { FinanceEntry, FinanceTarget } from "@/db/schema";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Wallet, Plus, Laptop, Shield, TrendingUp, Award, Target } from "lucide-react";

type FinanceData = {
  entries: FinanceEntry[];
  targets: FinanceTarget[];
  computed: {
    income: number;
    expense: number;
    cashFlow: number;
    savingsRate: number;
    monthlyIncome: number;
    monthlyExpense: number;
    monthlySaving: number;
    emergencyMonths: number;
    targetProgress: number;
  };
};

const icons: Record<string, typeof Laptop> = {
  laptop: Laptop,
  shield: Shield,
  "trending-up": TrendingUp,
  award: Award,
  target: Target,
};

export default function Finance() {
  const { data, loading, refetch } = useApi<FinanceData>("/api/finance");
  const [form, setForm] = useState({ type: "expense", category: "", amount: "", note: "", date: todayISO() });
  const [horizon, setHorizon] = useState(12);

  if (loading || !data) return <Spinner />;
  const { entries, targets, computed } = data;

  const proj = projectSavings(computed.monthlySaving, horizon).map((p) => ({
    month: `Bln ${p.month}`,
    amount: Math.round(p.amount),
  }));

  async function addEntry() {
    if (!form.amount) return;
    await postJSON("/api/finance", { ...form, amount: Number(form.amount) });
    setForm({ ...form, category: "", amount: "", note: "" });
    refetch();
  }

  async function topUp(t: FinanceTarget) {
    const add = prompt(`Tambah dana untuk ${t.name} (Rp):`, "500000");
    if (!add) return;
    await postJSON("/api/finance", {
      kind: "target-update",
      id: t.id,
      currentAmount: t.currentAmount + Number(add),
    });
    refetch();
  }

  return (
    <div>
      <SectionHeader
        title="Finance Center"
        subtitle="Cash flow, savings rate, dana darurat & target keuangan."
        icon={<Wallet className="h-5 w-5" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Cash Flow (total)" value={formatIDR(computed.cashFlow)} accent={computed.cashFlow >= 0 ? "#34d399" : "#f87171"} />
        <Stat label="Savings Rate" value={`${(computed.savingsRate * 100).toFixed(0)}%`} accent="#fbbf24" sub={`${formatIDR(computed.monthlySaving)}/bln`} />
        <Stat label="Dana Darurat" value={`${computed.emergencyMonths.toFixed(1)} bln`} accent="#38bdf8" sub="dari target 6 bln" />
        <Stat label="Pengeluaran/bln" value={formatIDR(computed.monthlyExpense)} accent="#fb923c" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Projection */}
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Prediksi Tabungan</h3>
              <p className="text-xs text-slate-400">Proyeksi akumulasi tabungan ke depan</p>
            </div>
            <div className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
              {[6, 12, 24].map((h) => (
                <button key={h} onClick={() => setHorizon(h)} className={`rounded-md px-3 py-1 text-xs transition ${horizon === h ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-white"}`}>
                  {h} bln
                </button>
              ))}
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={proj}>
                <defs>
                  <linearGradient id="fp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2740" vertical={false} />
                <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} width={50} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} />
                <Tooltip contentStyle={{ background: "#0d1220", border: "1px solid #1e2740", borderRadius: 12, fontSize: 12 }} formatter={(v) => formatIDR(Number(v))} />
                <Area type="monotone" dataKey="amount" stroke="#fbbf24" fill="url(#fp)" strokeWidth={2} name="Akumulasi" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Estimasi {horizon} bulan: <span className="font-semibold text-amber-300">{formatIDR(computed.monthlySaving * horizon)}</span>
          </p>
        </Card>

        {/* Add entry */}
        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><Plus className="h-4 w-4" /> Catat Transaksi</h3>
          <div className="space-y-3">
            <div className="flex gap-2">
              {["income", "expense"].map((t) => (
                <button key={t} onClick={() => setForm({ ...form, type: t })} className={`flex-1 rounded-lg border py-2 text-sm capitalize transition ${form.type === t ? "border-indigo-500 bg-indigo-500/15 text-white" : "border-white/10 text-slate-400"}`}>
                  {t === "income" ? "Pemasukan" : "Pengeluaran"}
                </button>
              ))}
            </div>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Kategori (cth. Gaji, Makan)" className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} type="number" placeholder="Jumlah (Rp)" className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Catatan (opsional)" className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 placeholder:text-slate-600" />
            <button onClick={addEntry} className="w-full rounded-lg bg-indigo-500 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400">Simpan</button>
          </div>
        </Card>
      </div>

      {/* Targets */}
      <h3 className="mb-3 mt-6 font-semibold text-white">Target Keuangan</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {targets.map((t) => {
          const Icon = icons[t.icon] ?? Target;
          const pct = Math.min(100, Math.round((t.currentAmount / t.targetAmount) * 100));
          return (
            <Card key={t.id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{t.name}</p>
                    <p className="text-xs text-slate-400">{formatIDR(t.currentAmount)} / {formatIDR(t.targetAmount)}</p>
                  </div>
                </div>
                <button onClick={() => topUp(t)} className="rounded-md border border-white/10 px-2 py-1 text-xs text-slate-300 hover:border-indigo-500/40 hover:text-white">+ Dana</button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <ProgressBar value={pct} color="#fbbf24" />
                <span className="text-sm font-semibold text-white">{pct}%</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent entries */}
      <h3 className="mb-3 mt-6 font-semibold text-white">Transaksi Terakhir</h3>
      <Card className="!p-0">
        <div className="divide-y divide-white/5">
          {entries.slice(0, 12).map((e) => (
            <div key={e.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <p className="text-slate-200">{e.category}</p>
                <p className="text-xs text-slate-500">{e.date}{e.note ? ` · ${e.note}` : ""}</p>
              </div>
              <span className={`font-semibold ${e.type === "income" ? "text-emerald-400" : "text-rose-400"}`}>
                {e.type === "income" ? "+" : "-"}{formatIDR(e.amount)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
