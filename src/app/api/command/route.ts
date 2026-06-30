import { getOverview, getFinance, getSkills, getProjects } from "@/lib/data";
import { projectSavings } from "@/lib/scores";
import { formatIDR } from "@/lib/format";

export const dynamic = "force-dynamic";

// Lightweight intent matcher for the Command Center.
export async function POST(req: Request) {
  const { query } = await req.json();
  const q = (query || "").toLowerCase();

  // Savings projection
  if (q.includes("tabungan") || q.includes("saving") || q.includes("prediksi")) {
    const { computed } = await getFinance();
    const monthsMatch = q.match(/(\d+)\s*bulan/);
    const months = monthsMatch ? parseInt(monthsMatch[1]) : 12;
    const proj = projectSavings(computed.monthlySaving, months);
    const total = proj[proj.length - 1]?.amount ?? 0;
    return Response.json({
      type: "answer",
      title: `Prediksi tabungan ${months} bulan`,
      value: formatIDR(total),
      detail: `Berdasarkan rata-rata menabung ${formatIDR(computed.monthlySaving)}/bulan (savings rate ${(computed.savingsRate * 100).toFixed(0)}%).`,
    });
  }

  // Laptop / target progress
  if (q.includes("laptop") || q.includes("target")) {
    const { targets } = await getFinance();
    const t =
      targets.find((x) => q.includes("laptop") && x.name.toLowerCase().includes("laptop")) ||
      targets.sort((a, b) => b.currentAmount / b.targetAmount - a.currentAmount / a.targetAmount)[0];
    if (t) {
      const pct = Math.round((t.currentAmount / t.targetAmount) * 100);
      const remaining = t.targetAmount - t.currentAmount;
      return Response.json({
        type: "answer",
        title: `Progress menuju ${t.name}`,
        value: `${pct}%`,
        detail: `Terkumpul ${formatIDR(t.currentAmount)} dari ${formatIDR(t.targetAmount)}. Kurang ${formatIDR(remaining)}.`,
      });
    }
  }

  // Weakest skill
  if (q.includes("skill") || q.includes("tertinggal") || q.includes("lemah")) {
    const { skills } = await getSkills();
    const weakest = [...skills].sort(
      (a, b) => a.level / a.targetLevel - b.level / b.targetLevel,
    )[0];
    if (weakest) {
      return Response.json({
        type: "answer",
        title: "Skill paling tertinggal",
        value: weakest.name,
        detail: `Level ${weakest.level}/${weakest.targetLevel}. Roadmap berikutnya: ${weakest.roadmap}.`,
      });
    }
  }

  // Weekly focus / priority
  if (q.includes("fokus") || q.includes("prioritas") || q.includes("minggu")) {
    const projects = await getProjects();
    const top = [...projects]
      .filter((p) => p.status === "active")
      .sort((a, b) => {
        const order = { critical: 3, high: 2, medium: 1, low: 0 } as Record<string, number>;
        return order[b.priority] - order[a.priority];
      })[0];
    if (top) {
      return Response.json({
        type: "answer",
        title: "Fokus utama saat ini",
        value: top.name,
        detail: `Prioritas ${top.priority}. Next action: ${top.nextAction}`,
      });
    }
  }

  // Current condition
  if (q.includes("kondisi") || q.includes("score") || q.includes("skor") || q.includes("hari ini")) {
    const o = await getOverview();
    return Response.json({
      type: "answer",
      title: "Kondisi saat ini",
      value: `Life Score ${o.scores.life}`,
      detail: `Health ${o.scores.health} · Career ${o.scores.career} · Finance ${o.scores.finance} · Discipline ${o.scores.discipline}. Mode: ${o.today?.mode ?? "-"}.`,
    });
  }

  return Response.json({
    type: "empty",
    title: "Tidak dikenali",
    detail: "Coba: 'prediksi tabungan 12 bulan', 'progress laptop', 'skill tertinggal', 'fokus minggu ini'.",
  });
}
