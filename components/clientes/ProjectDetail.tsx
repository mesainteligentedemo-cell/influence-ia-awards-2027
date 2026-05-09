"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ProgressBar,
  STATUS_LABEL,
  VERTICAL_LABEL,
  activityTone,
  fmtCurrency,
  fmtDate,
  fmtRel,
  milestoneTone,
  phaseTone,
  statusTone,
} from "./visual";
import type {
  ActivityEvent,
  BudgetInfo,
  Deliverable,
  Milestone,
  Phase,
  Project,
} from "@/lib/clientes/types";

interface SnapshotPayload {
  id: string;
  progress: number;
  status: Project["status"];
  phases: Phase[];
  milestones: Milestone[];
  hours: { total: number; consumed: number };
  budget: BudgetInfo;
}

export default function ProjectDetail({
  initial,
  clientName,
}: {
  initial: Project;
  clientName: string;
}) {
  const [project, setProject] = useState<Project>(initial);
  const [events, setEvents] = useState<ActivityEvent[]>(initial.events);
  const [live, setLive] = useState<"connecting" | "live" | "down">(
    "connecting",
  );
  const [pulseId, setPulseId] = useState<string | null>(null);

  // SSE
  useEffect(() => {
    const es = new EventSource(
      `/api/clientes/proyectos/${initial.id}/stream`,
    );
    es.addEventListener("snapshot", (e) => {
      try {
        const snap = JSON.parse((e as MessageEvent).data) as SnapshotPayload;
        setProject((prev) => ({
          ...prev,
          progress: snap.progress,
          status: snap.status,
          phases: snap.phases,
          milestones: snap.milestones,
          hours: snap.hours,
          budget: snap.budget,
        }));
        setLive("live");
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("activity", (e) => {
      try {
        const ev = JSON.parse((e as MessageEvent).data) as ActivityEvent;
        setEvents((prev) => [ev, ...prev].slice(0, 80));
        setPulseId(ev.id);
        setTimeout(() => setPulseId((id) => (id === ev.id ? null : id)), 2200);
      } catch {
        /* ignore */
      }
    });
    es.onerror = () => setLive("down");
    es.onopen = () => setLive("live");
    return () => es.close();
  }, [initial.id]);

  const tone = statusTone(project.status);
  const daysLeft = useMemo(() => {
    const ms = new Date(project.endDate).getTime() - Date.now();
    return Math.max(0, Math.round(ms / 86_400_000));
  }, [project.endDate]);

  return (
    <main className="mx-auto max-w-[1400px] px-[clamp(1.2rem,4vw,2.5rem)] py-10 md:py-12">
      <Link
        href="/clientes/portal"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.32em] text-bone-dim transition-colors hover:text-cyan"
      >
        ← Volver al portal
      </Link>

      {/* HERO */}
      <section className="rounded-3xl border border-line bg-void/60 p-7 backdrop-blur-md md:p-10">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-[60ch]">
            <p className="font-mono text-[0.55rem] uppercase tracking-[0.36em] text-bone-dim">
              {VERTICAL_LABEL[project.vertical]} · {project.client}
            </p>
            <h1 className="mt-3 text-[clamp(1.75rem,4vw,3rem)] font-medium leading-tight text-bone">
              {project.name}
            </h1>
            <p className="mt-3 text-[0.95rem] text-bone-dim">{project.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <LiveBadge state={live} />
            <span className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.28em]">
              <span className={`size-1.5 rounded-full ${tone.dot}`} />
              <span className={tone.text}>{STATUS_LABEL[project.status]}</span>
            </span>
          </div>
        </div>

        <div className="mt-8 grid items-end gap-8 md:grid-cols-[2fr_3fr]">
          <div>
            <p className="font-mono text-[0.55rem] uppercase tracking-[0.32em] text-bone-dim">
              Avance global
            </p>
            <p className="mt-2 font-serif text-[clamp(3rem,8vw,5.5rem)] italic leading-none text-cyan">
              {Math.round(project.progress)}%
            </p>
          </div>
          <div className="space-y-3">
            <ProgressBar value={project.progress} tone="cyan" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat
                label="Equipo"
                value={`${project.team.length}`}
                sub="personas"
              />
              <Stat
                label="Horas"
                value={`${project.hours.consumed}`}
                sub={`/ ${project.hours.total} h`}
              />
              <Stat
                label="Presupuesto"
                value={`${Math.round(
                  (project.budget.consumed / project.budget.total) * 100,
                )}%`}
                sub="consumido"
              />
              <Stat label="Faltan" value={`${daysLeft}`} sub="días" accent="cyan" />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* COL IZQUIERDA */}
        <div className="space-y-6">
          <PhasesPanel phases={project.phases} />
          <MilestonesPanel milestones={project.milestones} />
          <DeliverablesPanel deliverables={project.deliverables} />
          <BudgetPanel budget={project.budget} hours={project.hours} />
        </div>

        {/* COL DERECHA */}
        <div className="space-y-6">
          <TeamPanel team={project.team} />
          <ActivityPanel
            events={events}
            pulseId={pulseId}
            projectId={project.id}
            clientName={clientName}
          />
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponentes

function LiveBadge({ state }: { state: "connecting" | "live" | "down" }) {
  const colors =
    state === "live"
      ? { dot: "bg-cyan", txt: "text-cyan", glow: "0 0 12px var(--color-cyan)" }
      : state === "down"
        ? { dot: "bg-magenta", txt: "text-magenta", glow: "none" }
        : { dot: "bg-bone-dim", txt: "text-bone-dim", glow: "none" };
  const label =
    state === "live" ? "En vivo" : state === "down" ? "Reconectando" : "Conectando";
  return (
    <span className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.28em]">
      <span
        className={`size-1.5 rounded-full ${colors.dot} ${
          state === "live" ? "animate-pulse" : ""
        }`}
        style={{ boxShadow: colors.glow }}
      />
      <span className={colors.txt}>{label}</span>
    </span>
  );
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "cyan";
}) {
  return (
    <div>
      <p className="font-mono text-[0.5rem] uppercase tracking-[0.32em] text-bone-dim">
        {label}
      </p>
      <p
        className={`mt-1 font-serif text-2xl italic leading-none ${
          accent === "cyan" ? "text-cyan" : "text-bone"
        }`}
      >
        {value}
      </p>
      {sub && (
        <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.24em] text-dim">
          {sub}
        </p>
      )}
    </div>
  );
}

function PhasesPanel({ phases }: { phases: Phase[] }) {
  return (
    <Panel title="Fases" subtitle={`${phases.length} etapas`}>
      <div className="relative">
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-line" aria-hidden />
        <ul className="space-y-5">
          {phases.map((ph) => (
            <li key={ph.id} className="relative pl-7">
              <span
                className={`absolute left-0 top-1 size-3.5 rounded-full ring-2 ring-void ${phaseTone(
                  ph.status,
                )}`}
                aria-hidden
              />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-bone">{ph.name}</p>
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
                  {fmtDate(ph.startDate)} → {fmtDate(ph.endDate)}
                </p>
              </div>
              <div className="mt-2">
                <ProgressBar
                  value={ph.progress}
                  tone={ph.status === "completado" ? "bone" : "cyan"}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

function MilestonesPanel({ milestones }: { milestones: Milestone[] }) {
  if (milestones.length === 0) return null;
  return (
    <Panel title="Hitos activos" subtitle={`${milestones.length} en seguimiento`}>
      <ul className="space-y-4">
        {milestones.map((m) => (
          <li
            key={m.id}
            className="rounded-xl border border-line/70 bg-black/20 p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`size-1.5 rounded-full ${
                  m.status === "completado" ? "bg-cyan" :
                  m.status === "en-curso" ? "bg-cyan-pale" :
                  m.status === "bloqueado" ? "bg-magenta" :
                  "bg-bone-dim"
                }`} />
                <p className="text-sm text-bone">{m.name}</p>
              </div>
              <p className={`font-mono text-[0.55rem] uppercase tracking-[0.28em] ${milestoneTone(m.status)}`}>
                {fmtDate(m.dueDate)}
              </p>
            </div>
            <div className="mt-3">
              <ProgressBar
                value={m.progress}
                tone={m.status === "bloqueado" ? "magenta" : "cyan"}
              />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function DeliverablesPanel({
  deliverables,
}: {
  deliverables: Deliverable[];
}) {
  if (deliverables.length === 0) {
    return (
      <Panel title="Entregables" subtitle="0">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-bone-dim">
          Aún sin entregables publicados.
        </p>
      </Panel>
    );
  }
  return (
    <Panel title="Entregables" subtitle={`${deliverables.length} archivos`}>
      <ul className="divide-y divide-line">
        {deliverables.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-bone">{d.name}</p>
              <p className="mt-0.5 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
                {d.type} · {fmtDate(d.date)}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.24em] ${
                d.status === "aprobado"
                  ? "border-cyan/50 text-cyan"
                  : d.status === "en-revision"
                    ? "border-cyan-pale/50 text-cyan-pale"
                    : "border-line text-bone-dim"
              }`}
            >
              {d.status}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function BudgetPanel({
  budget,
  hours,
}: {
  budget: BudgetInfo;
  hours: { total: number; consumed: number };
}) {
  const budgetPct = (budget.consumed / budget.total) * 100;
  const hoursPct = (hours.consumed / hours.total) * 100;
  return (
    <Panel title="Recursos" subtitle="Tiempo y presupuesto">
      <div className="space-y-5">
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
            <span>Presupuesto</span>
            <span className="text-bone">
              {fmtCurrency(budget.consumed, budget.currency)} /{" "}
              {fmtCurrency(budget.total, budget.currency)}
            </span>
          </div>
          <ProgressBar value={budgetPct} tone={budgetPct > 90 ? "magenta" : "cyan"} />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
            <span>Horas</span>
            <span className="text-bone">
              {hours.consumed} / {hours.total} h
            </span>
          </div>
          <ProgressBar value={hoursPct} tone={hoursPct > 90 ? "magenta" : "cyan"} />
        </div>
      </div>
    </Panel>
  );
}

function TeamPanel({ team }: { team: Project["team"] }) {
  return (
    <Panel title="Equipo" subtitle={`${team.length} personas`}>
      <ul className="grid grid-cols-2 gap-3">
        {team.map((m) => (
          <li
            key={m.name}
            className="flex items-center gap-3 rounded-xl border border-line/70 bg-black/20 p-3"
          >
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan/30 to-magenta/20 font-mono text-[0.65rem] tracking-[0.18em] text-bone ring-1 ring-line">
              {m.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm text-bone">{m.name}</p>
              <p className="truncate font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
                {m.role}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ActivityPanel({
  events,
  pulseId,
  projectId,
  clientName,
}: {
  events: ActivityEvent[];
  pulseId: string | null;
  projectId: string;
  clientName: string;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setErr(null);
    try {
      const res = await fetch(
        `/api/clientes/proyectos/${projectId}/comentarios`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: draft }),
        },
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudo enviar.");
      }
      setDraft("");
    } catch (er) {
      setErr(er instanceof Error ? er.message : "Error inesperado.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Panel
      title="Actividad en vivo"
      subtitle="Stream SSE"
      headerExtra={
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
          {events.length} eventos
        </span>
      }
    >
      <form
        onSubmit={send}
        className="mb-5 rounded-xl border border-line/70 bg-black/30 p-3"
      >
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Escribe como ${clientName}…`}
            maxLength={500}
            className="flex-1 rounded-md border border-line bg-black/40 px-3 py-2 text-sm text-bone placeholder:text-dim focus:border-cyan focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            className="rounded-md bg-cyan px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.28em] text-void transition-colors hover:bg-cyan-pale disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? "…" : "Enviar"}
          </button>
        </div>
        {err && (
          <p className="mt-2 font-mono text-[0.6rem] text-magenta">{err}</p>
        )}
      </form>

      <ul ref={listRef} className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {events.map((ev) => {
            const tone = activityTone(ev.type);
            const isPulse = ev.id === pulseId;
            return (
              <motion.li
                key={ev.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex gap-3 rounded-xl border border-line/60 bg-black/20 p-3 transition-shadow ${
                  isPulse ? `ring-1 ${tone.ring} shadow-[0_0_24px_-6px_currentColor]` : ""
                }`}
              >
                <span className={`mt-1 h-3 w-1 rounded-full ${tone.bar}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm text-bone">{ev.actor}</p>
                    <p className="shrink-0 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-dim">
                      {fmtRel(ev.ts)}
                    </p>
                  </div>
                  <p className="mt-1 text-[0.85rem] text-bone-dim">{ev.message}</p>
                  <p className="mt-1.5 font-mono text-[0.5rem] uppercase tracking-[0.32em] text-dim">
                    {tone.label}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {events.length === 0 && (
          <li className="rounded-xl border border-dashed border-line p-6 text-center font-mono text-[0.65rem] uppercase tracking-[0.28em] text-bone-dim">
            Esperando primera señal…
          </li>
        )}
      </ul>
    </Panel>
  );
}

function Panel({
  title,
  subtitle,
  headerExtra,
  children,
}: {
  title: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-void/60 p-6 backdrop-blur-md">
      <header className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="font-mono text-[0.6rem] uppercase tracking-[0.36em] text-bone">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
              {subtitle}
            </p>
          )}
        </div>
        {headerExtra}
      </header>
      {children}
    </section>
  );
}
