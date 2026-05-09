import { NextResponse } from "next/server";
import { clearSession } from "@/lib/clientes/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
