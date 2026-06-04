/**
 * /status — Public Health Status Dashboard
 *
 * Visualiza el estado actual de todos los servicios
 * Actualización en tiempo real (polling cada 10s)
 */

"use client";

import { useEffect, useState } from "react";
import type { HealthStatus } from "@/lib/health";

const STATUS_COLORS = {
  healthy: "#36a64f",
  degraded: "#ffa500",
  unhealthy: "#ff0000",
};

const STATUS_LABELS = {
  healthy: "Healthy",
  degraded: "Degraded",
  unhealthy: "Unhealthy",
};

function StatusBadge({
  status,
}: {
  status: "healthy" | "degraded" | "unhealthy";
}) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.25rem 0.75rem",
        borderRadius: "0.25rem",
        backgroundColor: STATUS_COLORS[status],
        color: "white",
        fontSize: "0.875rem",
        fontWeight: "600",
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchHealth = async () => {
    try {
      const response = await fetch("/api/health");
      const data = await response.json();
      setHealth(data);
      setLastUpdate(new Date());
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch health:", error);
      setLoading(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchHealth();
  }, []);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(fetchHealth, 10000); // 10 seconds
    return () => clearInterval(interval);
  }, [autoRefresh]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!health) {
    return <div>Failed to load health status</div>;
  }

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "2rem",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <h1>System Health Status</h1>

      {/* Header Status */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div style={{ border: "1px solid #ccc", padding: "1rem" }}>
          <div style={{ fontSize: "0.875rem", color: "#666" }}>
            Overall Status
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold", marginTop: "0.5rem" }}>
            {health.readiness ? "✅ Ready" : "⚠️ Not Ready"}
          </div>
        </div>

        <div style={{ border: "1px solid #ccc", padding: "1rem" }}>
          <div style={{ fontSize: "0.875rem", color: "#666" }}>
            Healthy Services
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold", marginTop: "0.5rem" }}>
            {health.summary.healthy}/{health.checks.length}
          </div>
        </div>

        <div style={{ border: "1px solid #ccc", padding: "1rem" }}>
          <div style={{ fontSize: "0.875rem", color: "#666" }}>
            Last Update
          </div>
          <div style={{ fontSize: "0.875rem", marginTop: "0.5rem" }}>
            {lastUpdate?.toLocaleTimeString() || "—"}
          </div>
        </div>

        <div style={{ border: "1px solid #ccc", padding: "1rem" }}>
          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Auto Refresh (10s)</span>
          </label>
        </div>
      </div>

      {/* Service Details */}
      <div>
        <h2>Service Details</h2>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.875rem",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" }}>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Service</th>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Status</th>
              <th style={{ padding: "0.75rem", textAlign: "right" }}>Latency</th>
              <th style={{ padding: "0.75rem", textAlign: "left" }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {health.checks.map((check) => (
              <tr key={check.service} style={{ borderBottom: "1px solid #eee" }}>
                <td
                  style={{ padding: "0.75rem", fontFamily: "monospace", fontWeight: "500" }}
                >
                  {check.service}
                </td>
                <td style={{ padding: "0.75rem" }}>
                  <StatusBadge status={check.status} />
                </td>
                <td style={{ padding: "0.75rem", textAlign: "right" }}>
                  {check.latency}ms
                </td>
                <td style={{ padding: "0.75rem", fontSize: "0.75rem", color: "#666" }}>
                  {check.error ? (
                    <code style={{ color: "#d32f2f" }}>{check.error}</code>
                  ) : (
                    "OK"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: "2rem",
          paddingTop: "1rem",
          borderTop: "1px solid #ddd",
          fontSize: "0.75rem",
          color: "#999",
        }}
      >
        <p>
          Timestamp: {new Date(health.timestamp).toLocaleString()}
        </p>
        <p>
          <a href="/api/health" style={{ color: "#0066cc" }}>
            View raw JSON
          </a>
        </p>
      </div>
    </div>
  );
}
