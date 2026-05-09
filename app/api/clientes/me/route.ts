import { NextResponse } from "next/server";
import { getCurrentClient } from "@/lib/clientes/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const me = await getCurrentClient();
  if (!me) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  return NextResponse.json({ id: me.id, name: me.name, email: me.email });
}
