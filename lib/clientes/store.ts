// Store en memoria · semilla + simulador de actividad
// Singleton vía globalThis para sobrevivir a HMR en dev (Turbopack).

import type {
  ActivityEvent,
  ActivityType,
  ClientAccount,
  Project,
} from "./types";

type Subscriber = (ev: { projectId: string; event: ActivityEvent; project: Project }) => void;

interface Store {
  clients: ClientAccount[];
  projects: Project[];
  subscribers: Set<Subscriber>;
  intervalId: ReturnType<typeof setInterval> | null;
}

const g = globalThis as unknown as { __clientesStore?: Store };

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function daysFromNow(d: number): string {
  const t = new Date();
  t.setDate(t.getDate() + d);
  return t.toISOString();
}

function seed(): Store {
  const clients: ClientAccount[] = [
    { id: "c_aurora", name: "Aurora Holding", email: "ana@aurora.mx", password: "aurora2026" },
    { id: "c_helios", name: "Helios Group", email: "carlos@helios.com", password: "helios2026" },
    { id: "c_demo", name: "Demo · Showcase", email: "demo@cliente.com", password: "demo" },
  ];

  const projects: Project[] = [
    {
      id: "p_aurora_brand",
      slug: "aurora-rebrand",
      name: "Aurora · Rebrand inmersivo",
      client: "Aurora Holding",
      clientId: "c_aurora",
      vertical: "cine",
      status: "en-curso",
      progress: 62,
      startDate: daysFromNow(-48),
      endDate: daysFromNow(34),
      description:
        "Sistema de identidad cinemática · key visuals 8K, motion logo y site immersive con scroll-driven shaders.",
      budget: { total: 1_850_000, consumed: 1_120_400, currency: "MXN" },
      hours: { total: 640, consumed: 412 },
      phases: [
        { id: "ph_1", name: "Discovery", status: "completado", startDate: daysFromNow(-48), endDate: daysFromNow(-32), progress: 100 },
        { id: "ph_2", name: "Concept & Direction", status: "completado", startDate: daysFromNow(-32), endDate: daysFromNow(-18), progress: 100 },
        { id: "ph_3", name: "Diseño & Prototipo", status: "en-curso", startDate: daysFromNow(-18), endDate: daysFromNow(6), progress: 72 },
        { id: "ph_4", name: "Producción · Cine 3.0", status: "en-curso", startDate: daysFromNow(-8), endDate: daysFromNow(20), progress: 28 },
        { id: "ph_5", name: "QA & Launch", status: "pendiente", startDate: daysFromNow(20), endDate: daysFromNow(34), progress: 0 },
      ],
      milestones: [
        { id: "m_1", name: "Aprobación key visual", dueDate: daysFromNow(2), progress: 92, status: "en-curso" },
        { id: "m_2", name: "Render 8K master", dueDate: daysFromNow(11), progress: 40, status: "en-curso" },
        { id: "m_3", name: "Beta site immersive", dueDate: daysFromNow(18), progress: 18, status: "en-curso" },
        { id: "m_4", name: "Launch privado", dueDate: daysFromNow(33), progress: 0, status: "pendiente" },
      ],
      team: [
        { name: "Víctor Mendoza", role: "Creative Director", initials: "VM" },
        { name: "Sofía Reyes", role: "Lead Designer", initials: "SR" },
        { name: "Iván Cobos", role: "WebGL Engineer", initials: "IC" },
        { name: "Lucía Padilla", role: "Producer", initials: "LP" },
      ],
      deliverables: [
        { id: "d_1", name: "Brandbook v2.pdf", type: "PDF", status: "aprobado", date: daysFromNow(-12) },
        { id: "d_2", name: "Key visual · 01.exr", type: "EXR", status: "en-revision", date: daysFromNow(-3) },
        { id: "d_3", name: "Motion logo · master.mov", type: "MOV", status: "borrador", date: daysFromNow(-1) },
      ],
      events: [],
    },
    {
      id: "p_aurora_app",
      slug: "aurora-app",
      name: "Aurora · App ejecutiva",
      client: "Aurora Holding",
      clientId: "c_aurora",
      vertical: "ingenieria",
      status: "en-revision",
      progress: 84,
      startDate: daysFromNow(-92),
      endDate: daysFromNow(14),
      description:
        "Cockpit ejecutivo con paneles en tiempo real, OAuth corporativo y reportes generativos por LLM.",
      budget: { total: 980_000, consumed: 866_200, currency: "MXN" },
      hours: { total: 480, consumed: 412 },
      phases: [
        { id: "ph_1", name: "Discovery", status: "completado", startDate: daysFromNow(-92), endDate: daysFromNow(-78), progress: 100 },
        { id: "ph_2", name: "Arquitectura", status: "completado", startDate: daysFromNow(-78), endDate: daysFromNow(-58), progress: 100 },
        { id: "ph_3", name: "Implementación", status: "completado", startDate: daysFromNow(-58), endDate: daysFromNow(-12), progress: 100 },
        { id: "ph_4", name: "QA & UAT", status: "en-curso", startDate: daysFromNow(-12), endDate: daysFromNow(8), progress: 65 },
        { id: "ph_5", name: "Lanzamiento", status: "pendiente", startDate: daysFromNow(8), endDate: daysFromNow(14), progress: 0 },
      ],
      milestones: [
        { id: "m_1", name: "UAT board ejecutivo", dueDate: daysFromNow(4), progress: 70, status: "en-curso" },
        { id: "m_2", name: "Pen-test cleared", dueDate: daysFromNow(7), progress: 55, status: "en-curso" },
        { id: "m_3", name: "Go-live producción", dueDate: daysFromNow(13), progress: 10, status: "pendiente" },
      ],
      team: [
        { name: "Iván Cobos", role: "Tech Lead", initials: "IC" },
        { name: "Marta Durán", role: "Backend", initials: "MD" },
        { name: "Diego Ortega", role: "Frontend", initials: "DO" },
      ],
      deliverables: [
        { id: "d_1", name: "Arquitectura · v3.fig", type: "FIG", status: "aprobado", date: daysFromNow(-44) },
        { id: "d_2", name: "Build · staging-128", type: "BUILD", status: "en-revision", date: daysFromNow(-1) },
      ],
      events: [],
    },
    {
      id: "p_helios_film",
      slug: "helios-film",
      name: "Helios · Film de marca",
      client: "Helios Group",
      clientId: "c_helios",
      vertical: "cine",
      status: "en-curso",
      progress: 41,
      startDate: daysFromNow(-22),
      endDate: daysFromNow(46),
      description:
        "Pieza de marca de 90'' generada con Higgsfield Cinema 3.0 + composición sonora original 7.1.",
      budget: { total: 95_000, consumed: 38_900, currency: "USD" },
      hours: { total: 520, consumed: 214 },
      phases: [
        { id: "ph_1", name: "Discovery", status: "completado", startDate: daysFromNow(-22), endDate: daysFromNow(-14), progress: 100 },
        { id: "ph_2", name: "Storyboard", status: "completado", startDate: daysFromNow(-14), endDate: daysFromNow(-4), progress: 100 },
        { id: "ph_3", name: "Generación AI", status: "en-curso", startDate: daysFromNow(-4), endDate: daysFromNow(18), progress: 45 },
        { id: "ph_4", name: "Composición sonora", status: "en-curso", startDate: daysFromNow(0), endDate: daysFromNow(28), progress: 12 },
        { id: "ph_5", name: "Edición & color", status: "pendiente", startDate: daysFromNow(28), endDate: daysFromNow(42), progress: 0 },
        { id: "ph_6", name: "Entrega", status: "pendiente", startDate: daysFromNow(42), endDate: daysFromNow(46), progress: 0 },
      ],
      milestones: [
        { id: "m_1", name: "Animatic aprobado", dueDate: daysFromNow(3), progress: 80, status: "en-curso" },
        { id: "m_2", name: "Render 4K final", dueDate: daysFromNow(24), progress: 22, status: "en-curso" },
        { id: "m_3", name: "Mezcla 7.1", dueDate: daysFromNow(34), progress: 5, status: "pendiente" },
      ],
      team: [
        { name: "Víctor Mendoza", role: "Creative Director", initials: "VM" },
        { name: "Sofía Reyes", role: "Art Director", initials: "SR" },
        { name: "Andrés Lima", role: "Sound Designer", initials: "AL" },
      ],
      deliverables: [
        { id: "d_1", name: "Storyboard · final.pdf", type: "PDF", status: "aprobado", date: daysFromNow(-5) },
        { id: "d_2", name: "Lookdev · plate-03.png", type: "PNG", status: "en-revision", date: daysFromNow(-1) },
      ],
      events: [],
    },
    {
      id: "p_helios_eco",
      slug: "helios-ecosistema",
      name: "Helios · Ecosistema digital",
      client: "Helios Group",
      clientId: "c_helios",
      vertical: "ecosistema",
      status: "planificacion",
      progress: 12,
      startDate: daysFromNow(-6),
      endDate: daysFromNow(180),
      description:
        "Roadmap multi-marca · sitio + intranet + flota de agentes IA conectados a HubSpot y Notion.",
      budget: { total: 320_000, consumed: 24_300, currency: "USD" },
      hours: { total: 1_200, consumed: 96 },
      phases: [
        { id: "ph_1", name: "Discovery", status: "en-curso", startDate: daysFromNow(-6), endDate: daysFromNow(20), progress: 35 },
        { id: "ph_2", name: "Arquitectura sistémica", status: "pendiente", startDate: daysFromNow(20), endDate: daysFromNow(60), progress: 0 },
        { id: "ph_3", name: "Sprints producción", status: "pendiente", startDate: daysFromNow(60), endDate: daysFromNow(160), progress: 0 },
        { id: "ph_4", name: "Lanzamiento por fases", status: "pendiente", startDate: daysFromNow(160), endDate: daysFromNow(180), progress: 0 },
      ],
      milestones: [
        { id: "m_1", name: "Workshop discovery", dueDate: daysFromNow(8), progress: 60, status: "en-curso" },
        { id: "m_2", name: "Mapa sistémico v1", dueDate: daysFromNow(26), progress: 5, status: "pendiente" },
      ],
      team: [
        { name: "Víctor Mendoza", role: "Strategist", initials: "VM" },
        { name: "Lucía Padilla", role: "Producer", initials: "LP" },
        { name: "Iván Cobos", role: "Solutions Architect", initials: "IC" },
      ],
      deliverables: [],
      events: [],
    },
  ];

  // Eventos iniciales sembrados (orden cronológico, luego revertimos al servir)
  const seedEvents = (projectId: string, items: Omit<ActivityEvent, "id" | "ts">[], spreadHours = 72) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const now = Date.now();
    const span = spreadHours * 3_600_000;
    items.forEach((it, i) => {
      proj.events.push({
        ...it,
        id: uid("ev"),
        ts: now - span + (i * span) / Math.max(1, items.length - 1),
      });
    });
  };

  seedEvents("p_aurora_brand", [
    { type: "system", actor: "sistema", message: "Proyecto sincronizado con repositorio principal." },
    { type: "design", actor: "Sofía Reyes", message: "Subió 6 nuevas variantes del key visual a Figma." },
    { type: "review", actor: "Víctor Mendoza", message: "Aprobó dirección cromática · variante 04 sigue." },
    { type: "commit", actor: "Iván Cobos", message: "Optimizó shader medusa · -32% GPU en M2." },
    { type: "deploy", actor: "ci/cd", message: "Deploy preview · build #421 listo en staging." },
    { type: "milestone", actor: "sistema", message: "Hito · Concept & Direction completado." },
    { type: "comment", actor: "Ana Lara · Aurora", message: "Solicitó ajustes en la tipografía secundaria." },
    { type: "design", actor: "Sofía Reyes", message: "Iteración tipográfica V2 lista para revisión." },
  ]);

  seedEvents("p_aurora_app", [
    { type: "deploy", actor: "ci/cd", message: "Build staging-128 desplegado." },
    { type: "commit", actor: "Marta Durán", message: "Endpoint /reports/llm con caché de 60s." },
    { type: "review", actor: "QA bot", message: "Suite e2e · 184/184 verde." },
    { type: "system", actor: "sistema", message: "Pen-test programado para próxima semana." },
  ]);

  seedEvents("p_helios_film", [
    { type: "design", actor: "Sofía Reyes", message: "Lookdev plate-03 publicado para feedback." },
    { type: "commit", actor: "Andrés Lima", message: "Layer atmosférica subgrave compuesta." },
    { type: "review", actor: "Víctor Mendoza", message: "Animatic · pase 04 aprobado con notas." },
  ]);

  seedEvents("p_helios_eco", [
    { type: "system", actor: "sistema", message: "Kickoff ejecutado · acceso al portal habilitado." },
    { type: "comment", actor: "Carlos Rangel · Helios", message: "Compartió documento de objetivos 2027." },
  ]);

  return {
    clients,
    projects,
    subscribers: new Set(),
    intervalId: null,
  };
}

function ensureStore(): Store {
  if (!g.__clientesStore) {
    g.__clientesStore = seed();
  }
  return g.__clientesStore;
}

const store = ensureStore();

// ─────────────────────────────────────────────────────────────────────────────
// Simulador de actividad · cada 6s avanza un proyecto activo y emite evento.
// Se asegura de no arrancar dos veces (sobrevive HMR).

const ACTORS_POOL = [
  "Sofía Reyes",
  "Iván Cobos",
  "Marta Durán",
  "Diego Ortega",
  "Andrés Lima",
  "Lucía Padilla",
  "Víctor Mendoza",
  "ci/cd",
  "QA bot",
];

const MESSAGES_BY_TYPE: Record<ActivityType, string[]> = {
  deploy: [
    "Deploy preview generado · listo para QA.",
    "Build de producción finalizado en {ms}ms.",
    "Pipeline #{n} verde · artefactos publicados.",
  ],
  commit: [
    "Refactor en componente Hero · -{pct}% bundle.",
    "Optimización shader · ahorro de {pct}% GPU.",
    "Push a rama feature/{slug} · {n} archivos modificados.",
  ],
  design: [
    "Subió iteración {n} en Figma.",
    "Nueva paleta cromática lista para revisión.",
    "Variante key visual actualizada · resolución 8K.",
  ],
  comment: [
    "Dejó nota en milestone activo.",
    "Resolvió hilo de feedback abierto.",
  ],
  milestone: [
    "Hito alcanzado · {pct}% completado.",
    "Avance acumulado en hito en curso · +{pct}%.",
  ],
  review: [
    "Aprobó cambios · pase {n}.",
    "Marcó observación menor · pendiente fix.",
    "Cerró revisión · todo verde.",
  ],
  system: [
    "Sincronización automática completada.",
    "Backup encriptado generado · {n} GB.",
  ],
};

function fillTemplate(template: string): string {
  return template
    .replace("{ms}", String(80 + Math.floor(Math.random() * 1900)))
    .replace("{pct}", String(2 + Math.floor(Math.random() * 12)))
    .replace("{n}", String(1 + Math.floor(Math.random() * 24)))
    .replace("{slug}", ["alpha", "beta", "delta", "lumen", "nova"][Math.floor(Math.random() * 5)]);
}

function randomEventType(): ActivityType {
  const weights: Array<[ActivityType, number]> = [
    ["commit", 4],
    ["design", 3],
    ["deploy", 2],
    ["review", 2],
    ["milestone", 1],
    ["system", 1],
    ["comment", 1],
  ];
  const total = weights.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * total;
  for (const [t, w] of weights) {
    r -= w;
    if (r <= 0) return t;
  }
  return "commit";
}

function tickSimulator() {
  const active = store.projects.filter(
    (p) => p.status !== "completado" && p.progress < 100,
  );
  if (active.length === 0) return;
  const proj = active[Math.floor(Math.random() * active.length)];

  // Avanza ligeramente progreso global
  const bump = Math.random() * 0.6; // 0..0.6%
  proj.progress = Math.min(99, proj.progress + bump);

  // Avanza una fase en curso
  const phaseInProg = proj.phases.find((ph) => ph.status === "en-curso");
  if (phaseInProg) {
    phaseInProg.progress = Math.min(100, phaseInProg.progress + bump * 1.5);
    if (phaseInProg.progress >= 100) {
      phaseInProg.status = "completado";
      const next = proj.phases.find((ph) => ph.status === "pendiente");
      if (next) next.status = "en-curso";
    }
  }

  // Avanza un milestone aleatorio activo
  const activeMs = proj.milestones.filter((m) => m.status === "en-curso");
  if (activeMs.length) {
    const ms = activeMs[Math.floor(Math.random() * activeMs.length)];
    ms.progress = Math.min(100, ms.progress + bump * 2);
    if (ms.progress >= 100) {
      ms.status = "completado";
    }
  }

  // Genera evento
  const type = randomEventType();
  const actor =
    type === "deploy"
      ? "ci/cd"
      : type === "review" && Math.random() > 0.5
        ? "QA bot"
        : ACTORS_POOL[Math.floor(Math.random() * ACTORS_POOL.length)];
  const tmpl =
    MESSAGES_BY_TYPE[type][
      Math.floor(Math.random() * MESSAGES_BY_TYPE[type].length)
    ];
  const event: ActivityEvent = {
    id: uid("ev"),
    ts: Date.now(),
    type,
    actor,
    message: fillTemplate(tmpl),
  };
  proj.events.push(event);
  // Mantén máximo 80 eventos por proyecto
  if (proj.events.length > 80) proj.events.splice(0, proj.events.length - 80);

  // Notifica suscriptores
  store.subscribers.forEach((fn) => {
    try {
      fn({ projectId: proj.id, event, project: proj });
    } catch {
      /* ignore */
    }
  });
}

function startSimulator() {
  if (store.intervalId) return;
  // 5–7s cadencia
  store.intervalId = setInterval(tickSimulator, 5500);
}

startSimulator();

// ─────────────────────────────────────────────────────────────────────────────
// API pública del store

export function findClientByCredentials(email: string, password: string): ClientAccount | null {
  const acc = store.clients.find(
    (c) => c.email.toLowerCase() === email.toLowerCase().trim() && c.password === password,
  );
  return acc ?? null;
}

export function findClientById(id: string): ClientAccount | null {
  return store.clients.find((c) => c.id === id) ?? null;
}

export function listProjectsForClient(clientId: string): Project[] {
  // Demo · ve todos los proyectos
  if (clientId === "c_demo") return store.projects;
  return store.projects.filter((p) => p.clientId === clientId);
}

export function getProject(projectId: string, clientId: string): Project | null {
  const p = store.projects.find((pp) => pp.id === projectId);
  if (!p) return null;
  if (clientId !== "c_demo" && p.clientId !== clientId) return null;
  return p;
}

export function appendComment(
  projectId: string,
  clientId: string,
  actor: string,
  message: string,
): ActivityEvent | null {
  const p = getProject(projectId, clientId);
  if (!p) return null;
  const ev: ActivityEvent = {
    id: uid("ev"),
    ts: Date.now(),
    type: "comment",
    actor,
    message: message.trim().slice(0, 500),
  };
  p.events.push(ev);
  store.subscribers.forEach((fn) => {
    try {
      fn({ projectId: p.id, event: ev, project: p });
    } catch {
      /* ignore */
    }
  });
  return ev;
}

export function subscribe(fn: Subscriber): () => void {
  store.subscribers.add(fn);
  return () => store.subscribers.delete(fn);
}
