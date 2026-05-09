// SSE · stream de eventos en tiempo real para el detalle de proyecto.
// Cada cliente abre EventSource y recibe `event` (snapshot inicial + updates).

import { getCurrentClient } from "@/lib/clientes/auth";
import { getProject, subscribe } from "@/lib/clientes/store";
import type { Project, ActivityEvent } from "@/lib/clientes/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function format(eventName: string, data: unknown) {
  return `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
}

function projectSnapshot(p: Project) {
  return {
    id: p.id,
    progress: p.progress,
    status: p.status,
    phases: p.phases,
    milestones: p.milestones,
    hours: p.hours,
    budget: p.budget,
  };
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const me = await getCurrentClient();
  if (!me) return new Response("No autenticado", { status: 401 });
  const { id } = await ctx.params;
  const proj = getProject(id, me.id);
  if (!proj) return new Response("No encontrado", { status: 404 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const send = (eventName: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(format(eventName, data)));
        } catch {
          /* stream cerrado */
        }
      };

      // Snapshot inicial
      send("snapshot", projectSnapshot(proj));

      // Suscripción a updates de cualquier proyecto, filtramos
      const unsub = subscribe(({ projectId, event, project }) => {
        if (projectId !== proj.id) return;
        send("activity", event satisfies ActivityEvent);
        send("snapshot", projectSnapshot(project));
      });

      // Heartbeat cada 20s · evita que proxies cierren la conexión
      const hb = setInterval(() => send("ping", { ts: Date.now() }), 20_000);

      const onAbort = () => {
        if (closed) return;
        closed = true;
        clearInterval(hb);
        unsub();
        try {
          controller.close();
        } catch {
          /* ignore */
        }
      };

      // Cierre cuando el cliente desconecta
      req.signal.addEventListener("abort", onAbort);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
