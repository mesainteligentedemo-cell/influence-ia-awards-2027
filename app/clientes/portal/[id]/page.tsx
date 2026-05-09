import { redirect, notFound } from "next/navigation";
import { getCurrentClient } from "@/lib/clientes/auth";
import { getProject } from "@/lib/clientes/store";
import PortalNav from "@/components/clientes/PortalNav";
import ProjectDetail from "@/components/clientes/ProjectDetail";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const me = await getCurrentClient();
  if (!me) redirect("/clientes");
  const { id } = await params;
  const proj = getProject(id, me.id);
  if (!proj) notFound();

  // Eventos en orden cronológico inverso para hidratación inicial
  const initial = {
    ...proj,
    events: [...proj.events].sort((a, b) => b.ts - a.ts).slice(0, 60),
  };

  return (
    <>
      <PortalNav client={{ name: me.name, email: me.email }} />
      <ProjectDetail initial={initial} clientName={me.name} />
    </>
  );
}
