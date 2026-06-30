import { db } from "@/db";
import { checkIns, habits, habitLogs, skillLogs, financeEntries } from "@/db/schema";
import { gte } from "drizzle-orm";
import { daysAgoISO } from "@/lib/format";

export const dynamic = "force-dynamic";

function avg(n: number[]) {
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0;
}

export async function GET() {
  const thisWeek = daysAgoISO(7);
  const lastWeek = daysAgoISO(14);

  const [allCheckins, allHabits, hLogs, sLogs, finance] = await Promise.all([
    db.select().from(checkIns).where(gte(checkIns.date, lastWeek)),
    db.select().from(habits),
    db.select().from(habitLogs).where(gte(habitLogs.date, lastWeek)),
    db.select().from(skillLogs).where(gte(skillLogs.date, lastWeek)),
    db.select().from(financeEntries).where(gte(financeEntries.date, thisWeek)),
  ]);

  const cur = allCheckins.filter((c) => c.date >= thisWeek);
  const prev = allCheckins.filter((c) => c.date < thisWeek);

  const curRecovery = avg(cur.map((c) => c.recovery));
  const prevRecovery = avg(prev.map((c) => c.recovery));
  const curSleep = avg(cur.map((c) => c.sleepHours));
  const curEnergy = avg(cur.map((c) => c.energy));

  const curHabit = hLogs.filter((l) => l.date >= thisWeek).length;
  const prevHabit = hLogs.filter((l) => l.date < thisWeek).length;
  const targetHabit = allHabits.reduce((a, h) => a + h.targetPerWeek, 0);

  const curHours = sLogs.filter((l) => l.date >= thisWeek).reduce((a, l) => a + l.hours, 0);
  const prevHours = sLogs.filter((l) => l.date < thisWeek).reduce((a, l) => a + l.hours, 0);

  const income = finance.filter((e) => e.type === "income").reduce((a, e) => a + e.amount, 0);
  const expense = finance.filter((e) => e.type === "expense").reduce((a, e) => a + e.amount, 0);

  const wins: string[] = [];
  const problems: string[] = [];
  const blockers: string[] = [];
  const priorities: string[] = [];

  if (curRecovery >= prevRecovery) wins.push(`Recovery rata-rata naik ke ${Math.round(curRecovery)} (dari ${Math.round(prevRecovery)})`);
  else problems.push(`Recovery turun ke ${Math.round(curRecovery)} dari ${Math.round(prevRecovery)} minggu lalu`);

  if (curSleep >= 7) wins.push(`Tidur sehat: rata-rata ${curSleep.toFixed(1)} jam/malam`);
  else { problems.push(`Tidur kurang: rata-rata ${curSleep.toFixed(1)} jam/malam`); blockers.push("Jam tidur tidak konsisten menahan energi & fokus"); }

  if (targetHabit > 0 && curHabit / targetHabit >= 0.7) wins.push(`Habit konsisten: ${curHabit}/${targetHabit} tercapai`);
  else { problems.push(`Habit di bawah target: ${curHabit}/${targetHabit}`); priorities.push("Naikkan completion habit inti minimal 70%"); }

  if (curHours >= prevHours) wins.push(`Jam belajar naik: ${curHours.toFixed(1)} jam minggu ini`);
  else { problems.push(`Jam belajar turun: ${curHours.toFixed(1)} jam (dari ${prevHours.toFixed(1)})`); priorities.push("Jadwalkan blok belajar tetap setiap hari"); }

  if (income - expense > 0) wins.push(`Cash flow positif minggu ini`);
  else if (expense > 0) problems.push(`Pengeluaran melebihi pemasukan minggu ini`);

  if (curEnergy < 6) blockers.push("Energi harian rendah membatasi deep work");

  priorities.push("Eksekusi next action proyek prioritas tertinggi");
  priorities.push("Pertahankan jam tidur >7 jam untuk recovery stabil");
  if (curHours < 10) priorities.push("Targetkan 10+ jam belajar minggu depan");

  return Response.json({
    period: { from: thisWeek, to: new Date().toISOString().slice(0, 10) },
    metrics: {
      recovery: Math.round(curRecovery),
      recoveryDelta: Math.round(curRecovery - prevRecovery),
      sleep: +curSleep.toFixed(1),
      energy: +curEnergy.toFixed(1),
      habitDone: curHabit,
      habitTarget: targetHabit,
      learningHours: +curHours.toFixed(1),
      learningDelta: +(curHours - prevHours).toFixed(1),
      cashFlow: income - expense,
    },
    wins,
    problems,
    blockers,
    priorities,
  });
}
