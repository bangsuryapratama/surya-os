import { db } from "@/db";
import { checkIns } from "@/db/schema";
import { getCheckins } from "@/lib/data";
import { computeRecovery, suggestMode } from "@/lib/scores";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await getCheckins(30);
  return Response.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const sleepHours = Number(b.sleepHours) || 0;
  const sleepQuality = Number(b.sleepQuality) || 5;
  const energy = Number(b.energy) || 5;
  const mood = Number(b.mood) || 5;
  const body = Number(b.body) || 5;
  const stress = Number(b.stress) || 5;
  const recovery = computeRecovery({ sleepHours, sleepQuality, energy, body, stress });
  const mode = suggestMode({ recovery, energy, stress, focus: b.mainFocus });

  const date = b.date || new Date().toISOString().slice(0, 10);
  const values = {
    date,
    sleepTime: b.sleepTime || null,
    wakeTime: b.wakeTime || null,
    sleepHours,
    sleepQuality,
    energy,
    mood,
    body,
    stress,
    water: Number(b.water) || 0,
    weight: b.weight ? Number(b.weight) : null,
    activityMinutes: Number(b.activityMinutes) || 0,
    mainFocus: b.mainFocus || null,
    mode,
    recovery,
  };

  const existing = await db.select().from(checkIns).where(eq(checkIns.date, date)).limit(1);
  let row;
  if (existing.length > 0) {
    [row] = await db.update(checkIns).set(values).where(eq(checkIns.date, date)).returning();
  } else {
    [row] = await db.insert(checkIns).values(values).returning();
  }
  return Response.json({ ok: true, checkin: row, mode, recovery });
}
