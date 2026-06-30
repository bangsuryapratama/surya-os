import { db } from "@/db";
import { projects } from "@/db/schema";
import { getProjects } from "@/lib/data";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await getProjects();
  return Response.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(projects)
    .values({
      name: b.name,
      type: b.type || "experiment",
      description: b.description || null,
      progress: Number(b.progress) || 0,
      priority: b.priority || "medium",
      status: b.status || "active",
      nextAction: b.nextAction || null,
    })
    .returning();
  return Response.json({ ok: true, project: row });
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const set: Record<string, unknown> = {};
  if (b.progress !== undefined) set.progress = Number(b.progress);
  if (b.status !== undefined) set.status = b.status;
  if (b.priority !== undefined) set.priority = b.priority;
  if (b.nextAction !== undefined) set.nextAction = b.nextAction;
  const [row] = await db
    .update(projects)
    .set(set)
    .where(eq(projects.id, Number(b.id)))
    .returning();
  return Response.json({ ok: true, project: row });
}
