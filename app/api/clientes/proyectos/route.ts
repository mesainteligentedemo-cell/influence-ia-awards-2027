import { NextResponse } from "next/server";
import { getCurrentClient } from "@/lib/clientes/auth";
import { listProjectsForClient } from "@/lib/clientes/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const me = await getCurrentClient();
  if (!me) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  const projects = listProjectsForClient(me.id).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    client: p.client,
    vertical: p.vertical,
    status: p.status,
    progress: p.progress,
    startDate: p.startDate,
    endDate: p.endDate,
    description: p.description,
    nextMilestone:
      p.milestones.find((m) => m.status === "en-curso") ??
      p.milestones.find((m) => m.status === "pendiente") ??
      null,
    teamSize: p.team.length,
  }));
  return NextResponse.json({ projects });
}
