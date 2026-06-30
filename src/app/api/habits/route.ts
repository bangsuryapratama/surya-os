import { db } from "@/db";
import { habitLogs } from "@/db/schema";
import { getHabits } from "@/lib/data";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getHabits();
  return Response.json(data);
}

export async function POST(req: Request) {
  const b = await req.json();
  const habitId = Number(b.habitId);
  const date = b.date || new Date().toISOString().slice(0, 10);
  const existing = await db
    .select()
    .from(habitLogs)
    .where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date)))
    .limit(1);
  if (existing.length > 0) {
    await db
      .delete(habitLogs)
      .where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date)));
    return Response.json({ ok: true, completed: false });
  }
  await db.insert(habitLogs).values({ habitId, date, completed: true });
  return Response.json({ ok: true, completed: true });
}
