// Tipos del portal de clientes · seguimiento de proyectos en tiempo real

export type ProjectVertical =
  | "cine"
  | "arquitectura"
  | "ecosistema"
  | "ingenieria"
  | "executive";

export type ProjectStatus =
  | "planificacion"
  | "en-curso"
  | "en-revision"
  | "lanzamiento"
  | "completado";

export type PhaseStatus = "pendiente" | "en-curso" | "completado";

export type MilestoneStatus =
  | "pendiente"
  | "en-curso"
  | "completado"
  | "bloqueado";

export type DeliverableStatus = "borrador" | "en-revision" | "aprobado";

export type ActivityType =
  | "deploy"
  | "commit"
  | "design"
  | "comment"
  | "milestone"
  | "review"
  | "system";

export interface Phase {
  id: string;
  name: string;
  status: PhaseStatus;
  startDate: string; // ISO
  endDate: string;
  progress: number; // 0..100
}

export interface Milestone {
  id: string;
  name: string;
  dueDate: string;
  progress: number;
  status: MilestoneStatus;
}

export interface TeamMember {
  name: string;
  role: string;
  initials: string;
}

export interface Deliverable {
  id: string;
  name: string;
  type: string;
  status: DeliverableStatus;
  date: string;
}

export interface ActivityEvent {
  id: string;
  ts: number; // epoch ms
  type: ActivityType;
  actor: string;
  message: string;
}

export interface BudgetInfo {
  total: number;
  consumed: number;
  currency: "MXN" | "USD";
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  client: string;
  clientId: string;
  vertical: ProjectVertical;
  status: ProjectStatus;
  progress: number; // 0..100
  startDate: string;
  endDate: string;
  description: string;
  budget: BudgetInfo;
  hours: { total: number; consumed: number };
  phases: Phase[];
  milestones: Milestone[];
  team: TeamMember[];
  deliverables: Deliverable[];
  events: ActivityEvent[];
}

export interface ClientAccount {
  id: string;
  name: string;
  email: string;
  password: string; // mock · plaintext on purpose
}
