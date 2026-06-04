/**
 * Slack Alerts
 * Notifica a un canal de Slack cuando hay cambios en el estado de salud
 */

import type { HealthStatus, HealthCheckResult } from "./health";

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL || "";
const SLACK_ALERT_CHANNEL = process.env.SLACK_ALERT_CHANNEL || "#infrastructure-alerts";

interface SlackMessage {
  channel: string;
  text: string;
  attachments: Array<{
    color: string;
    title: string;
    title_link?: string;
    text: string;
    fields: Array<{
      title: string;
      value: string;
      short?: boolean;
    }>;
    ts: number;
  }>;
}

function getColorForStatus(
  status: "healthy" | "degraded" | "unhealthy"
): string {
  switch (status) {
    case "healthy":
      return "#36a64f"; // green
    case "degraded":
      return "#ffa500"; // orange
    case "unhealthy":
      return "#ff0000"; // red
  }
}

function formatLatency(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export async function sendHealthAlert(
  currentStatus: HealthStatus,
  previousStatus: HealthStatus | null
) {
  // Solo alertar si hay cambio de estado o si pasamos a unhealthy
  const statusChanged = previousStatus && previousStatus.readiness !== currentStatus.readiness;
  const isUnhealthy = !currentStatus.readiness;

  if (!statusChanged && !isUnhealthy) {
    return; // Sin cambios, sin alertas
  }

  if (!SLACK_WEBHOOK_URL) {
    console.warn("[Slack] SLACK_WEBHOOK_URL no configurado");
    return;
  }

  const unhealthyServices = currentStatus.checks.filter(
    (c) => c.status === "unhealthy"
  );
  const degradedServices = currentStatus.checks.filter(
    (c) => c.status === "degraded"
  );

  const color = currentStatus.readiness ? "#36a64f" : "#ff0000";
  const title = currentStatus.readiness
    ? "✅ Sistema Recuperado"
    : "⚠️ Alerta de Salud del Sistema";

  const fields = [
    {
      title: "Estado",
      value: currentStatus.readiness ? "Listo" : "No Listo",
      short: true,
    },
    {
      title: "Servicios Sanos",
      value: `${currentStatus.summary.healthy}/${currentStatus.checks.length}`,
      short: true,
    },
  ];

  if (unhealthyServices.length > 0) {
    fields.push({
      title: "Servicios No Disponibles",
      value: unhealthyServices
        .map((s) => `• ${s.service}: ${s.error || "unknown error"}`)
        .join("\n"),
      short: false,
    });
  }

  if (degradedServices.length > 0) {
    fields.push({
      title: "Servicios Degradados",
      value: degradedServices
        .map((s) => `• ${s.service}: ${formatLatency(s.latency)}`)
        .join("\n"),
      short: false,
    });
  }

  const message: SlackMessage = {
    channel: SLACK_ALERT_CHANNEL,
    text: title,
    attachments: [
      {
        color,
        title,
        text: `Sistema: ${currentStatus.readiness ? "Operacional" : "Degradado"}`,
        fields,
        ts: Math.floor(new Date(currentStatus.timestamp).getTime() / 1000),
      },
    ],
  };

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error(
        `[Slack] Error al enviar alerta: ${response.status} ${response.statusText}`
      );
    }
  } catch (error) {
    console.error(
      "[Slack] Error de conexión:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

export async function sendDetailedHealthReport(status: HealthStatus) {
  if (!SLACK_WEBHOOK_URL) {
    console.warn("[Slack] SLACK_WEBHOOK_URL no configurado");
    return;
  }

  const fields = status.checks.map((check) => ({
    title: check.service,
    value: `${check.status} (${formatLatency(check.latency)})${
      check.error ? `\n_${check.error}_` : ""
    }`,
    short: true,
  }));

  const message: SlackMessage = {
    channel: SLACK_ALERT_CHANNEL,
    text: "📊 Reporte de Salud del Sistema",
    attachments: [
      {
        color: status.readiness ? "#36a64f" : "#ffa500",
        title: "Reporte Detallado de Salud",
        text: `Timestamp: ${status.timestamp}`,
        fields,
        ts: Math.floor(new Date(status.timestamp).getTime() / 1000),
      },
    ],
  };

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error(
        `[Slack] Error al enviar reporte: ${response.status} ${response.statusText}`
      );
    }
  } catch (error) {
    console.error(
      "[Slack] Error de conexión:",
      error instanceof Error ? error.message : String(error)
    );
  }
}
