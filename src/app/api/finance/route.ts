import { db } from "@/db";
import { financeEntries, financeTargets } from "@/db/schema";
import { getFinance } from "@/lib/data";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getFinance();
  return Response.json(data);
}

export async function POST(req: Request) {
  const b = await req.json();
  if (b.kind === "target") {
    const [row] = await db
      .insert(financeTargets)
      .values({
        name: b.name,
        category: b.category || "goal",
        targetAmount: Number(b.targetAmount) || 0,
        currentAmount: Number(b.currentAmount) || 0,
        icon: b.icon || "target",
      })
      .returning();
    return Response.json({ ok: true, target: row });
  }
  if (b.kind === "target-update") {
    const [row] = await db
      .update(financeTargets)
      .set({ currentAmount: Number(b.currentAmount) || 0 })
      .where(eq(financeTargets.id, Number(b.id)))
      .returning();
    return Response.json({ ok: true, target: row });
  }
  const [row] = await db
    .insert(financeEntries)
    .values({
      date: b.date || new Date().toISOString().slice(0, 10),
      type: b.type || "expense",
      category: b.category || "Lainnya",
      amount: Number(b.amount) || 0,
      note: b.note || null,
    })
    .returning();
  return Response.json({ ok: true, entry: row });
}
