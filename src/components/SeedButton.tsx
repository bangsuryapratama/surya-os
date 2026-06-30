"use client";

import { useState } from "react";
import { Database, Check, RefreshCw } from "lucide-react";

export default function SeedButton() {
  const [status, setStatus] = useState<"idle" | "loading" | "seeded" | "exists">("idle");

  async function seed() {
    setStatus("loading");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setStatus(data.seeded ? "seeded" : "exists");
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      setStatus("idle");
    }
  }

  return (
    <button
      onClick={seed}
      disabled={status === "loading"}
      className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/20 disabled:opacity-50"
    >
      {status === "loading" ? (
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
      ) : status === "seeded" ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" />
      ) : (
        <Database className="h-3.5 w-3.5" />
      )}
      {status === "idle" && "Seed Demo Data"}
      {status === "loading" && "Seeding…"}
      {status === "seeded" && "Seeded! Reload…"}
      {status === "exists" && "Already seeded. Reload…"}
    </button>
  );
}
