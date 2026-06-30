import { getOverview } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getOverview();
  return Response.json(data);
}
