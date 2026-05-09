import { redirect } from "next/navigation";
import { getCurrentClient } from "@/lib/clientes/auth";
import { listProjectsForClient } from "@/lib/clientes/store";
import PortalNav from "@/components/clientes/PortalNav";
import ProjectsGrid, {
  type ProjectListItem,
} from "@/components/clientes/ProjectsGrid";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const me = await getCurrentClient();
  if (!me) redirect("/clientes");

  const raw = listProjectsForClient(me.id);
  const projects: ProjectListItem[] = raw.map((p) => ({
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

  const activos = projects.filter(
    (p) => p.status !== "completado",
  ).length;
  const promedio =
    projects.length === 0
      ? 0
      : Math.round(
          projects.reduce((a, p) => a + p.progress, 0) / projects.length,
        );

  return (
    <>
      <PortalNav client={{ name: me.name, email: me.email }} />
      <main className="mx-auto max-w-[1400px] px-[clamp(1.2rem,4vw,2.5rem)] py-10 md:py-14">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.36em] text-bone-dim">
              Bienvenido, {me.name}
            </p>
            <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-medium leading-tight text-bone">
              Avance de tus proyectos
            </h1>
            <p className="mt-2 max-w-[60ch] text-[0.95rem] text-bone-dim">
              Cada tarjeta se actualiza en tiempo real conforme el equipo de
              Víctor·IA empuja commits, deploys, diseños y revisiones.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-void/60 p-5 backdrop-blur-md">
            <Stat label="Proyectos" value={String(projects.length)} />
            <Stat label="Activos" value={String(activos)} accent="cyan" />
            <Stat label="Avance prom." value={`${promedio}%`} accent="cyan" />
          </div>
        </header>

        <ProjectsGrid projects={projects} />

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 font-mono text-[0.55rem] uppercase tracking-[0.32em] text-dim">
          <span>Víctor·IA · Studio of impossible systems</span>
          <span>v1.0 · realtime sync · SSE</span>
        </footer>
      </main>
    </>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "cyan";
}) {
  return (
    <div className="min-w-[80px]">
      <p className="font-mono text-[0.5rem] uppercase tracking-[0.32em] text-bone-dim">
        {label}
      </p>
      <p
        className={`mt-1.5 font-serif text-2xl italic ${
          accent === "cyan" ? "text-cyan" : "text-bone"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
