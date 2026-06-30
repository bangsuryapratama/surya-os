"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CommandPalette from "./CommandPalette";
import {
  LayoutDashboard,
  HeartPulse,
  Wallet,
  Code2,
  FolderKanban,
  Repeat,
  Telescope,
  CalendarCheck,
  ClipboardCheck,
  Command,
  Menu,
  X,
} from "lucide-react";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "Inti" },
  { href: "/check-in", label: "Daily Check-In", icon: ClipboardCheck, group: "Inti" },
  { href: "/health", label: "Health Center", icon: HeartPulse, group: "Pilar" },
  { href: "/finance", label: "Finance Center", icon: Wallet, group: "Pilar" },
  { href: "/career", label: "Developer Career", icon: Code2, group: "Pilar" },
  { href: "/projects", label: "Project Center", icon: FolderKanban, group: "Pilar" },
  { href: "/habits", label: "Habit Center", icon: Repeat, group: "Pilar" },
  { href: "/vision", label: "Future Vision", icon: Telescope, group: "Arah" },
  { href: "/review", label: "Weekly Review", icon: CalendarCheck, group: "Arah" },
];

const groups = ["Inti", "Pilar", "Arah"];

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-white/10 bg-[#0a0e1a]/95 backdrop-blur transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-sm font-black text-white shadow-lg">
            S
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white">Surya OS</p>
            <p className="text-[10px] text-slate-500">Personal Operating System</p>
          </div>
        </div>

        <nav className="space-y-5 px-3 py-5">
          {groups.map((g) => (
            <div key={g}>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                {g}
              </p>
              <div className="space-y-1">
                {nav
                  .filter((n) => n.group === g)
                  .map((n) => {
                    const Icon = n.icon;
                    const active = pathname === n.href;
                    return (
                      <Link
                        key={n.href}
                        href={n.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                          active
                            ? "bg-indigo-500/15 font-medium text-white"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? "text-indigo-300" : ""}`} />
                        {n.label}
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>

        <div className="absolute bottom-4 left-0 right-0 px-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-slate-400">
            <p className="font-medium text-slate-300">Bertumbuh 1% setiap hari</p>
            <p className="mt-0.5 text-slate-500">Konsistensi {">"} motivasi</p>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#070a13]/80 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="hidden sm:block">
              <p className="text-sm text-slate-400">
                Selamat datang kembali, <span className="font-semibold text-white">Surya Pratama</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setCmdOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-400 transition hover:border-indigo-500/40 hover:text-white"
          >
            <Command className="h-4 w-4" />
            <span className="hidden sm:inline">Command Center</span>
            <kbd className="ml-1 rounded bg-white/5 px-1.5 py-0.5 text-[10px]">⌘K</kbd>
          </button>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="fade-up mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
    </div>
  );
}
