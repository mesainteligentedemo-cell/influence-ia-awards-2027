// Auth mínima · cookie HttpOnly con id de cliente. No criptográfica · uso interno demo.
import { cookies } from "next/headers";
import { findClientById } from "./store";
import type { ClientAccount } from "./types";

export const SESSION_COOKIE = "vi_clientes_sid";

export async function setSession(clientId: string) {
  const c = await cookies();
  c.set(SESSION_COOKIE, clientId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8h
  });
}

export async function clearSession() {
  const c = await cookies();
  c.delete(SESSION_COOKIE);
}

export async function getCurrentClient(): Promise<ClientAccount | null> {
  const c = await cookies();
  const id = c.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  return findClientById(id);
}
