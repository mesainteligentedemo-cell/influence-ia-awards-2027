import { NextResponse } from "next/server";
import { getCurrentClient } from "@/lib/clientes/auth";
import { appendComment, getProject } from "@/lib/clientes/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const me = await getCurrentClient();
  if (!me) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  const { id } = await ctx.params;
  if (!getProject(id, me.id))
    return NextResponse.json({ error: "Proyecto no encontrado." }, { status: 404 });

  let body: { message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }
  const message = (body.message || "").toString().trim();
  if (!message) {
    return NextResponse.json({ error: "Mensaje vacío." }, { status: 400 });
  }
  const actor = `${me.name}`;
  const ev = appendComment(id, me.id, actor, message);
  if (!ev) return NextResponse.json({ error: "No se pudo registrar." }, { status: 500 });
  return NextResponse.json({ event: ev });
}
