"use client";

import type {
  ActivityType,
  MilestoneStatus,
  PhaseStatus,
  ProjectStatus,
  ProjectVertical,
} from "@/lib/clientes/types";

export const VERTICAL_LABEL: Record<ProjectVertical, string> = {
  cine: "Cine 3.0",
  arquitectura: "Arquitectura",
  ecosistema: "Ecosistema",
  ingenieria: "Ingeniería",
  executive: "Executive",
};

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  planificacion: "Planificación",
  "en-curso": "En curso",
  "en-revision": "En revisión",
  lanzamiento: "Lanzamiento",
  completado: "Completado",
};

export function statusTone(s: ProjectStatus) {
  switch (s) {
    case "planificacion":
      return { dot: "bg-bone-dim", text: "text-bone-dim" };
    case "en-curso":
      return { dot: "bg-cyan", text: "text-cyan" };
    case "en-revision":
      return { dot: "bg-cyan-pale", text: "text-cyan-pale" };
    case "lanzamiento":
      return { dot: "bg-magenta", text: "text-magenta" };
    case "completado":
      return { dot: "bg-bone", text: "text-bone" };
  }
}

export function phaseTone(s: PhaseStatus) {
  switch (s) {
    case "completado":
      return "bg-cyan/90";
    case "en-curso":
      return "bg-cyan-pale";
    case "pendiente":
      return "bg-bone/15";
  }
}

export function milestoneTone(s: MilestoneStatus) {
  switch (s) {
    case "completado":
      return "text-cyan";
    case "en-curso":
      return "text-cyan-pale";
    case "pendiente":
      return "text-bone-dim";
    case "bloqueado":
      return "text-magenta";
  }
}

export function activityTone(t: ActivityType): { ring: string; bar: string; label: string } {
  switch (t) {
    case "deploy":
      return { ring: "ring-cyan/50", bar: "bg-cyan", label: "Deploy" };
    case "commit":
      return { ring: "ring-bone/30", bar: "bg-bone", label: "Commit" };
    case "design":
      return { ring: "ring-magenta/40", bar: "bg-magenta", label: "Diseño" };
    case "comment":
      return { ring: "ring-bone-dim/30", bar: "bg-bone-dim", label: "Mensaje" };
    case "milestone":
      return { ring: "ring-cyan-pale/50", bar: "bg-cyan-pale", label: "Hito" };
    case "review":
      return { ring: "ring-cyan-rim/50", bar: "bg-cyan-rim", label: "Revisión" };
    case "system":
      return { ring: "ring-dim/40", bar: "bg-dim", label: "Sistema" };
  }
}

export function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

export function fmtRel(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "ahora";
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return `hace ${d} d`;
}

export function fmtCurrency(n: number, currency: "MXN" | "USD") {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(n);
}

export function ProgressBar({
  value,
  label,
  tone = "cyan",
}: {
  value: number;
  label?: string;
  tone?: "cyan" | "magenta" | "bone";
}) {
  const fill =
    tone === "magenta"
      ? "bg-magenta"
      : tone === "bone"
        ? "bg-bone"
        : "bg-cyan";
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex justify-between font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim/80">
          <span>{label}</span>
          <span>{Math.round(value)}%</span>
        </div>
      )}
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-line">
        <div
          className={`absolute inset-y-0 left-0 ${fill} transition-[width] duration-700 ease-out`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}
