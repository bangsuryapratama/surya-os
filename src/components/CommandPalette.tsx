"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  LayoutDashboard,
  HeartPulse,
  Wallet,
  Code2,
  FolderKanban,
  Repeat,
  Telescope,
  CalendarCheck,
  ClipboardCheck,
} from "lucide-react";

type Answer = { type: string; title: string; value?: string; detail?: string };

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/check-in", label: "Daily Check-In", icon: ClipboardCheck },
  { href: "/health", label: "Health Center", icon: HeartPulse },
  { href: "/finance", label: "Finance Center", icon: Wallet },
  { href: "/career", label: "Developer Career", icon: Code2 },
  { href: "/projects", label: "Project Center", icon: FolderKanban },
  { href: "/habits", label: "Habit Center", icon: Repeat },
  { href: "/vision", label: "Future Vision", icon: Telescope },
  { href: "/review", label: "Weekly Review", icon: CalendarCheck },
];

const suggestions = [
  "Berapa prediksi tabungan 12 bulan?",
  "Berapa progress menuju target laptop?",
  "Skill apa yang paling tertinggal?",
  "Apa fokus utama minggu ini?",
  "Bagaimana kondisi saya hari ini?",
];

export default function CommandPalette({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setAnswer(null);
    }
  }, [open]);

  async function ask(q: string) {
    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch("/api/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      setAnswer(await res.json());
    } finally {
      setLoading(false);
    }
  }

  const filteredNav = navItems.filter((n) =>
    n.label.toLowerCase().includes(query.toLowerCase()),
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="glass glow w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query.trim()) ask(query);
            }}
            placeholder="Tanya Surya OS atau cari halaman…"
            className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
          />
          <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">ESC</kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {loading && (
            <div className="p-4 text-center text-sm text-slate-400">Menganalisis data…</div>
          )}

          {answer && (
            <div className="m-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" /> {answer.title}
              </div>
              {answer.value && (
                <p className="mt-1 text-2xl font-bold text-white">{answer.value}</p>
              )}
              {answer.detail && <p className="mt-1 text-sm text-slate-300">{answer.detail}</p>}
            </div>
          )}

          {filteredNav.length > 0 && (
            <div className="px-2 pb-1 pt-2 text-[11px] uppercase tracking-wide text-slate-500">
              Navigasi
            </div>
          )}
          {filteredNav.map((n) => {
            const Icon = n.icon;
            return (
              <button
                key={n.href}
                onClick={() => {
                  router.push(n.href);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-200 hover:bg-white/5"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                {n.label}
              </button>
            );
          })}

          <div className="px-2 pb-1 pt-3 text-[11px] uppercase tracking-wide text-slate-500">
            Tanya Command Center
          </div>
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                ask(s);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-white/5"
            >
              <Sparkles className="h-4 w-4 text-indigo-400" />
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
