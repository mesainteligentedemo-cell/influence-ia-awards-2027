import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portal · Clientes — Víctor·IA",
  description:
    "Avance de proyectos digitales en tiempo real · timeline, hitos, equipo y deliverables.",
  robots: { index: false, follow: false },
};

export default function ClientesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-void text-bone">
      {/* Grid sutil de fondo · cohesivo con la estética del studio */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(232,242,240,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,242,240,0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse at 50% 30%, black 30%, transparent 80%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at 20% 0%, rgba(0,240,255,0.08), transparent 55%), radial-gradient(ellipse at 80% 100%, rgba(255,46,196,0.06), transparent 55%)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
