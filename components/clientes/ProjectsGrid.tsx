"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ProgressBar,
  STATUS_LABEL,
  VERTICAL_LABEL,
  fmtDate,
  statusTone,
} from "./visual";
import type { Milestone, ProjectStatus, ProjectVertical } from "@/lib/clientes/types";

export interface ProjectListItem {
  id: string;
  slug: string;
  name: string;
  client: string;
  vertical: ProjectVertical;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  endDate: string;
  description: string;
  nextMilestone: Milestone | null;
  teamSize: number;
}

export default function ProjectsGrid({ projects }: { projects: ProjectListItem[] }) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-line p-10 text-center">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.28em] text-bone-dim">
          Aún no hay proyectos asignados a tu cuenta.
        </p>
      </div>
    );
  }
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((p, i) => {
        const tone = statusTone(p.status);
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: i * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <Link
              href={`/clientes/portal/${p.id}`}
              className="group flex h-full flex-col gap-5 rounded-2xl border border-line bg-void/60 p-6 transition-all hover:border-cyan/60 hover:bg-cyan/[0.03]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.32em] text-bone-dim">
                    {VERTICAL_LABEL[p.vertical]}
                  </p>
                  <h3 className="mt-2 text-lg font-medium leading-tight text-bone">
                    {p.name}
                  </h3>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.24em]">
                  <span className={`size-1.5 rounded-full ${tone.dot}`} />
                  <span className={tone.text}>{STATUS_LABEL[p.status]}</span>
                </span>
              </div>

              <p className="line-clamp-2 text-[0.85rem] text-bone-dim">
                {p.description}
              </p>

              <ProgressBar value={p.progress} label="Avance global" />

              <div className="flex items-center justify-between gap-3 text-[0.75rem]">
                <div>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-dim">
                    Próximo hito
                  </p>
                  <p className="mt-1 text-bone">
                    {p.nextMilestone ? p.nextMilestone.name : "Sin pendientes"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-dim">
                    Entrega
                  </p>
                  <p className="mt-1 text-bone">{fmtDate(p.endDate)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-4">
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
                  {p.teamSize} en el equipo
                </span>
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-cyan opacity-0 transition-opacity group-hover:opacity-100">
                  Ver detalle →
                </span>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
