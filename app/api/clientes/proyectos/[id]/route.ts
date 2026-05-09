import { NextResponse } from "next/server";
import { getCurrentClient } from "@/lib/clientes/auth";
import { getProject } from "@/lib/clientes/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const me = await getCurrentClient();
  if (!me) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  const { id } = await ctx.params;
  const proj = getProject(id, me.id);
  if (!proj) return NextResponse.json({ error: "Proyecto no encontrado." }, { status: 404 });
  // Devolvemos eventos en orden cronológico inverso (más nuevo primero)
  const events = [...proj.events].sort((a, b) => b.ts - a.ts).slice(0, 60);
  return NextResponse.json({ ...proj, events });
}
