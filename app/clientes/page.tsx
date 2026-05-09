"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const DEMO_USERS = [
  { label: "Aurora Holding", email: "ana@aurora.mx", password: "aurora2026" },
  { label: "Helios Group", email: "carlos@helios.com", password: "helios2026" },
  { label: "Showcase · Demo", email: "demo@cliente.com", password: "demo" },
];

export default function ClientesLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/clientes/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Acceso denegado.");
      }
      router.push("/clientes/portal");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(u: (typeof DEMO_USERS)[number]) {
    setEmail(u.email);
    setPassword(u.password);
  }

  return (
    <main className="relative grid min-h-screen place-items-center px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[440px]"
      >
        <div className="mb-10 flex flex-col items-center gap-4">
          <span
            className="block size-3 rounded-full bg-cyan"
            style={{ boxShadow: "0 0 24px var(--color-cyan)" }}
          />
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.36em] text-bone-dim">
            Víctor·IA · Portal de clientes
          </span>
          <h1 className="display-md text-center text-bone">
            Tus proyectos
            <br />
            en <em className="text-cyan">tiempo real</em>.
          </h1>
        </div>

        <form
          onSubmit={submit}
          className="rounded-2xl border border-line bg-void/60 p-7 backdrop-blur-md"
        >
          <label className="block">
            <span className="font-mono text-[0.55rem] uppercase tracking-[0.32em] text-bone-dim">
              Email corporativo
            </span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-lg border border-line bg-black/30 px-4 py-3 text-sm text-bone placeholder:text-dim focus:border-cyan focus:outline-none"
              placeholder="cliente@empresa.com"
            />
          </label>
          <label className="mt-5 block">
            <span className="font-mono text-[0.55rem] uppercase tracking-[0.32em] text-bone-dim">
              Contraseña
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border border-line bg-black/30 px-4 py-3 text-sm text-bone focus:border-cyan focus:outline-none"
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p className="mt-4 rounded-md border border-magenta/40 bg-magenta/10 px-3 py-2 font-mono text-[0.7rem] text-magenta">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-cyan px-6 py-3 font-mono text-[0.65rem] uppercase tracking-[0.32em] text-void transition-all hover:bg-cyan-pale disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verificando…" : "Entrar al portal →"}
          </button>

          <div className="mt-7 border-t border-line pt-5">
            <p className="mb-3 font-mono text-[0.55rem] uppercase tracking-[0.32em] text-bone-dim">
              Acceso rápido · demo
            </p>
            <div className="flex flex-col gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => fillDemo(u)}
                  className="flex items-center justify-between rounded-md border border-line/60 px-3 py-2 text-left text-xs transition-colors hover:border-cyan hover:bg-cyan/5"
                >
                  <span className="text-bone">{u.label}</span>
                  <span className="font-mono text-[0.6rem] text-bone-dim">
                    {u.email}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </form>

        <p className="mt-6 text-center font-mono text-[0.55rem] uppercase tracking-[0.32em] text-dim">
          Sesión cifrada · 8 h · cookie HttpOnly
        </p>
      </motion.div>
    </main>
  );
}
