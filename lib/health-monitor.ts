/**
 * Health Monitor — Ejecución periódica en background
 * Monitorea servicios cada X segundos y envía alertas
 * Se puede ejecutar como:
 *  - Worker/Cron en Vercel
 *  - Función que se llama desde middlewares
 *  - Script standalone en Docker
 */

import { runHealthChecks, type HealthStatus } from "./health";
import { sendHealthAlert, sendDetailedHealthReport } from "./slack-alerts";

interface MonitorState {
  lastStatus: HealthStatus | null;
  isRunning: boolean;
  lastCheckTime: number;
  consecutiveFailures: number;
  maxConsecutiveFailures: number;
}

const DEFAULT_CHECK_INTERVAL = 30 * 1000; // 30 segundos
const DETAILED_REPORT_INTERVAL = 4 * 60 * 60 * 1000; // 4 horas
const MAX_CONSECUTIVE_FAILURES = 3; // Escalalar alerta después de 3 fallos

let monitorState: MonitorState = {
  lastStatus: null,
  isRunning: false,
  lastCheckTime: 0,
  consecutiveFailures: 0,
  maxConsecutiveFailures: MAX_CONSECUTIVE_FAILURES,
};

let monitorIntervalId: NodeJS.Timer | null = null;
let reportIntervalId: NodeJS.Timer | null = null;

export function startHealthMonitor(
  checkInterval = DEFAULT_CHECK_INTERVAL,
  reportInterval = DETAILED_REPORT_INTERVAL
) {
  if (monitorState.isRunning) {
    console.warn("[HealthMonitor] Already running, skipping start");
    return;
  }

  console.log(
    `[HealthMonitor] Starting with ${checkInterval}ms interval, reports every ${reportInterval}ms`
  );

  monitorState.isRunning = true;

  // Check periódico
  monitorIntervalId = setInterval(async () => {
    try {
      const currentStatus = await runHealthChecks();
      monitorState.lastCheckTime = Date.now();

      // Verificar si cambió el estado
      if (monitorState.lastStatus) {
        const statusChanged =
          monitorState.lastStatus.readiness !== currentStatus.readiness;

        if (statusChanged) {
          console.log(
            `[HealthMonitor] Status change: ${
              monitorState.lastStatus.readiness ? "ready → not ready" : "not ready → ready"
            }`
          );
          await sendHealthAlert(currentStatus, monitorState.lastStatus);
          monitorState.consecutiveFailures = 0;
        }
      }

      // Reset consecutive failures si todo está bien
      if (currentStatus.readiness) {
        monitorState.consecutiveFailures = 0;
      } else {
        monitorState.consecutiveFailures++;
        if (
          monitorState.consecutiveFailures >=
          monitorState.maxConsecutiveFailures
        ) {
          console.error(
            `[HealthMonitor] ${monitorState.consecutiveFailures} consecutive failures, escalating alert`
          );
          // Podrías enviar alerta más urgente aquí (e.g., SMS, PagerDuty)
        }
      }

      monitorState.lastStatus = currentStatus;

      // Log
      console.log(
        `[HealthMonitor] Check completed: ${currentStatus.summary.healthy}/${currentStatus.checks.length} healthy, ` +
          `readiness=${currentStatus.readiness}`
      );
    } catch (error) {
      console.error(
        "[HealthMonitor] Check failed:",
        error instanceof Error ? error.message : String(error)
      );
      monitorState.consecutiveFailures++;
    }
  }, checkInterval);

  // Reporte detallado periódico
  reportIntervalId = setInterval(async () => {
    if (monitorState.lastStatus) {
      console.log("[HealthMonitor] Sending detailed report...");
      await sendDetailedHealthReport(monitorState.lastStatus);
    }
  }, reportInterval);
}

export function stopHealthMonitor() {
  if (monitorIntervalId) {
    clearInterval(monitorIntervalId);
    monitorIntervalId = null;
  }
  if (reportIntervalId) {
    clearInterval(reportIntervalId);
    reportIntervalId = null;
  }
  monitorState.isRunning = false;
  console.log("[HealthMonitor] Stopped");
}

export function getMonitorState(): MonitorState {
  return { ...monitorState };
}

export function isMonitorRunning(): boolean {
  return monitorState.isRunning;
}
