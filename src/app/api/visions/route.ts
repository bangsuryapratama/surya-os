import { db } from "@/db";
import { visions } from "@/db/schema";
import { getVisions } from "@/lib/data";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await getVisions();
  return Response.json(rows);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const [row] = await db
    .update(visions)
    .set({ achieved: !!b.achieved })
    .where(eq(visions.id, Number(b.id)))
    .returning();
  return Response.json({ ok: true, vision: row });
}
