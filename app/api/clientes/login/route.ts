import { NextResponse } from "next/server";
import { findClientByCredentials } from "@/lib/clientes/store";
import { setSession } from "@/lib/clientes/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }
  const email = (body.email || "").toString();
  const password = (body.password || "").toString();
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email y password requeridos." },
      { status: 400 },
    );
  }
  const client = findClientByCredentials(email, password);
  if (!client) {
    return NextResponse.json(
      { error: "Credenciales inválidas." },
      { status: 401 },
    );
  }
  await setSession(client.id);
  return NextResponse.json({
    id: client.id,
    name: client.name,
    email: client.email,
  });
}
