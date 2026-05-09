"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PortalNav({
  client,
}: {
  client: { name: string; email: string };
}) {
  const router = useRouter();
  const initials = client.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-void/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-[clamp(1.2rem,4vw,2.5rem)]">
        <Link href="/clientes/portal" className="flex items-center gap-3">
          <span
            className="block size-2.5 rounded-full bg-cyan"
            style={{ boxShadow: "0 0 12px var(--color-cyan)" }}
          />
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.32em] text-bone-dim">
            Víctor·IA <span className="text-bone">/ Portal</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.28em] text-bone-dim sm:block">
            {client.name}
          </span>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/clientes/logout", { method: "POST" });
              router.push("/clientes");
              router.refresh();
            }}
            className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim transition-colors hover:border-cyan hover:text-cyan"
          >
            Salir
          </button>
          <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan/20 to-magenta/20 font-mono text-[0.7rem] tracking-[0.18em] text-bone ring-1 ring-line">
            {initials || "CL"}
          </span>
        </div>
      </div>
    </header>
  );
}
