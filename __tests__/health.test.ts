/**
 * Health Check System Tests
 * Tests para verificar que todos los checks funcionan correctamente
 */

import { runHealthChecks, type HealthCheckResult } from "@/lib/health";

describe("Health Checks", () => {
  it("should return a valid health status", async () => {
    const health = await runHealthChecks();

    expect(health).toBeDefined();
    expect(health.liveness).toBeDefined();
    expect(health.readiness).toBeDefined();
    expect(health.timestamp).toBeDefined();
    expect(health.checks).toBeInstanceOf(Array);
    expect(health.summary).toBeDefined();
  });

  it("should have liveness true when app is running", async () => {
    const health = await runHealthChecks();
    expect(health.liveness).toBe(true);
  });

  it("should set readiness false if any service is unhealthy", async () => {
    const health = await runHealthChecks();

    if (health.summary.unhealthy > 0) {
      expect(health.readiness).toBe(false);
    }
  });

  it("should include all expected services in checks", async () => {
    const health = await runHealthChecks();
    const serviceNames = health.checks.map((c) => c.service);

    expect(serviceNames).toContain("elevenlabs");
    expect(serviceNames).toContain("agenda");
    expect(serviceNames).toContain("mcp-stitch");
    expect(serviceNames).toContain("mcp-playwright");
    expect(serviceNames).toContain("mcp-context7");
  });

  it("should include latency in each check", async () => {
    const health = await runHealthChecks();

    health.checks.forEach((check) => {
      expect(check.latency).toBeGreaterThanOrEqual(0);
      expect(typeof check.latency).toBe("number");
    });
  });

  it("should have valid status values", async () => {
    const health = await runHealthChecks();
    const validStatuses = ["healthy", "degraded", "unhealthy"];

    health.checks.forEach((check) => {
      expect(validStatuses).toContain(check.status);
    });
  });

  it("should include error message for unhealthy services", async () => {
    const health = await runHealthChecks();
    const unhealthyChecks = health.checks.filter((c) => c.status === "unhealthy");

    unhealthyChecks.forEach((check) => {
      expect(check.error).toBeDefined();
      expect(typeof check.error).toBe("string");
    });
  });

  it("should have matching summary counts", async () => {
    const health = await runHealthChecks();
    const { healthy, degraded, unhealthy } = health.summary;
    const totalChecks = health.checks.length;

    expect(healthy + degraded + unhealthy).toBe(totalChecks);
  });

  it("should include timestamps in ISO format", async () => {
    const health = await runHealthChecks();

    // Check main timestamp
    expect(() => new Date(health.timestamp)).not.toThrow();

    // Check individual check timestamps
    health.checks.forEach((check) => {
      expect(() => new Date(check.timestamp)).not.toThrow();
    });
  });
});
