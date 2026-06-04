/**
 * GET /api/health
 *
 * Liveness + Readiness health check endpoint
 * - Liveness: ¿está corriendo la app?
 * - Readiness: ¿están listos todos los servicios críticos?
 *
 * Respuesta:
 *   {
 *     "liveness": true,
 *     "readiness": true,
 *     "timestamp": "2024-01-10T15:30:45.123Z",
 *     "checks": [
 *       {
 *         "service": "elevenlabs",
 *         "status": "healthy|degraded|unhealthy",
 *         "latency": 123,
 *         "timestamp": "...",
 *         "error": "opcional"
 *       }
 *     ],
 *     "summary": {
 *       "healthy": 4,
 *       "degraded": 1,
 *       "unhealthy": 0
 *     }
 *   }
 */

import { NextResponse } from "next/server";
import { runHealthChecks } from "@/lib/health";
import { sendHealthAlert } from "@/lib/slack-alerts";

// Global state para rastrear cambios de estado
let lastHealthStatus: any = null;
let lastAlertTime = 0;
const ALERT_COOLDOWN = 5 * 60 * 1000; // 5 minutos entre alertas

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const currentStatus = await runHealthChecks();

    // Enviar alerta a Slack si hay cambio de estado (con cooldown)
    const now = Date.now();
    if (
      lastHealthStatus &&
      lastHealthStatus.readiness !== currentStatus.readiness &&
      now - lastAlertTime > ALERT_COOLDOWN
    ) {
      await sendHealthAlert(currentStatus, lastHealthStatus);
      lastAlertTime = now;
    }

    lastHealthStatus = currentStatus;

    // Status HTTP: 200 si liveness, 503 si no readiness pero alive
    const statusCode = currentStatus.liveness
      ? currentStatus.readiness
        ? 200
        : 503
      : 500;

    return NextResponse.json(currentStatus, { status: statusCode });
  } catch (error) {
    console.error("[/api/health] Unhandled error:", error);
    return NextResponse.json(
      {
        liveness: true,
        readiness: false,
        timestamp: new Date().toISOString(),
        checks: [],
        summary: { healthy: 0, degraded: 0, unhealthy: 1 },
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
