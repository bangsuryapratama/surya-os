import { db } from "@/db";
import { skills, skillLogs } from "@/db/schema";
import { getSkills } from "@/lib/data";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getSkills();
  return Response.json(data);
}

export async function POST(req: Request) {
  const b = await req.json();
  // log a learning session and bump hours + level slightly
  const hours = Number(b.hours) || 0;
  const skillId = Number(b.skillId);
  await db.insert(skillLogs).values({
    skillId,
    date: b.date || new Date().toISOString().slice(0, 10),
    hours,
    note: b.note || null,
  });
  // bump hours; level up by hours (0.5h ~ 1 point), capped at target
  await db
    .update(skills)
    .set({
      hours: sql`${skills.hours} + ${hours}`,
      level: sql`LEAST(${skills.targetLevel}, ${skills.level} + ${Math.round(hours * 1.5)})`,
    })
    .where(eq(skills.id, skillId));
  return Response.json({ ok: true });
}
