/**
 * Health Check System
 * Liveness + Readiness checks para todas las APIs y MCP servers
 * Integración con Slack para alertas
 */

export interface HealthCheckResult {
  service: string;
  status: "healthy" | "degraded" | "unhealthy";
  latency: number; // ms
  timestamp: string;
  details?: Record<string, any>;
  error?: string;
}

export interface HealthStatus {
  liveness: boolean;
  readiness: boolean;
  timestamp: string;
  checks: HealthCheckResult[];
  summary: {
    healthy: number;
    degraded: number;
    unhealthy: number;
  };
}

const HEALTH_CHECK_CONFIG = {
  elevenlabs: {
    url: "https://api.elevenlabs.io/v1/models",
    timeout: 5000,
    method: "GET",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
    },
  },
  firestore: {
    timeout: 5000,
    check: "firestore",
  },
  agenda: {
    url: "http://localhost:3000/api/agenda/health",
    timeout: 3000,
    method: "GET",
  },
  "mcp-stitch": {
    url: "http://localhost:3001/health",
    timeout: 3000,
    method: "GET",
  },
  "mcp-playwright": {
    url: "http://localhost:3002/health",
    timeout: 3000,
    method: "GET",
  },
  "mcp-context7": {
    url: "http://localhost:3003/health",
    timeout: 3000,
    method: "GET",
  },
};

async function checkElevenLabs(): Promise<HealthCheckResult> {
  const startTime = performance.now();
  try {
    const response = await fetch(
      HEALTH_CHECK_CONFIG.elevenlabs.url,
      {
        method: HEALTH_CHECK_CONFIG.elevenlabs.method,
        headers: HEALTH_CHECK_CONFIG.elevenlabs.headers,
        signal: AbortSignal.timeout(HEALTH_CHECK_CONFIG.elevenlabs.timeout),
      }
    );
    const latency = performance.now() - startTime;

    if (!response.ok) {
      return {
        service: "elevenlabs",
        status: response.status >= 500 ? "unhealthy" : "degraded",
        latency,
        timestamp: new Date().toISOString(),
        error: `HTTP ${response.status}`,
        details: { statusCode: response.status },
      };
    }

    const data = await response.json();
    return {
      service: "elevenlabs",
      status: "healthy",
      latency,
      timestamp: new Date().toISOString(),
      details: {
        modelsAvailable: Array.isArray(data) ? data.length : 0,
      },
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    return {
      service: "elevenlabs",
      status: "unhealthy",
      latency,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function checkFirestore(): Promise<HealthCheckResult> {
  const startTime = performance.now();
  try {
    // Intenta conectarse a Firestore via getDoc en una colección de test
    const { getFirestore, getDoc, doc } = await import("firebase/firestore");

    // Asume que firebase app está inicializado en otro lado
    // TODO: Ajustar según tu configuración real de Firebase
    const db = getFirestore();

    // Health check: intenta leer un doc de test
    await getDoc(doc(db, "_health_checks", "ping"));

    const latency = performance.now() - startTime;
    return {
      service: "firestore",
      status: "healthy",
      latency,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    // Si el error es "not found", está sano (conectado pero no existe el doc)
    const isNotFound = error instanceof Error && error.message.includes("not found");
    return {
      service: "firestore",
      status: isNotFound ? "healthy" : "unhealthy",
      latency,
      timestamp: new Date().toISOString(),
      error: !isNotFound ? (error instanceof Error ? error.message : String(error)) : undefined,
    };
  }
}

async function checkAgenda(): Promise<HealthCheckResult> {
  const startTime = performance.now();
  try {
    const response = await fetch(
      HEALTH_CHECK_CONFIG.agenda.url,
      {
        method: HEALTH_CHECK_CONFIG.agenda.method,
        signal: AbortSignal.timeout(HEALTH_CHECK_CONFIG.agenda.timeout),
      }
    );
    const latency = performance.now() - startTime;

    if (!response.ok) {
      return {
        service: "agenda",
        status: response.status >= 500 ? "unhealthy" : "degraded",
        latency,
        timestamp: new Date().toISOString(),
        error: `HTTP ${response.status}`,
      };
    }

    return {
      service: "agenda",
      status: "healthy",
      latency,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    return {
      service: "agenda",
      status: "unhealthy",
      latency,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function checkMcpServer(
  name: "mcp-stitch" | "mcp-playwright" | "mcp-context7"
): Promise<HealthCheckResult> {
  const startTime = performance.now();
  const config = HEALTH_CHECK_CONFIG[name];

  if (!("url" in config)) {
    return {
      service: name,
      status: "unhealthy",
      latency: 0,
      timestamp: new Date().toISOString(),
      error: "Configuration error",
    };
  }

  try {
    const response = await fetch(config.url, {
      method: config.method,
      signal: AbortSignal.timeout(config.timeout),
    });
    const latency = performance.now() - startTime;

    if (!response.ok) {
      return {
        service: name,
        status: response.status >= 500 ? "unhealthy" : "degraded",
        latency,
        timestamp: new Date().toISOString(),
        error: `HTTP ${response.status}`,
      };
    }

    return {
      service: name,
      status: "healthy",
      latency,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    return {
      service: name,
      status: "unhealthy",
      latency,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function runHealthChecks(): Promise<HealthStatus> {
  const results = await Promise.all([
    checkElevenLabs(),
    checkAgenda(),
    checkMcpServer("mcp-stitch"),
    checkMcpServer("mcp-playwright"),
    checkMcpServer("mcp-context7"),
  ]);

  // Firestore check es más complejo, se ejecuta separado
  // Por ahora lo omitimos para evitar dependencias circulares
  // TODO: Refactor para inyectar la instancia de Firestore

  const summary = {
    healthy: results.filter((r) => r.status === "healthy").length,
    degraded: results.filter((r) => r.status === "degraded").length,
    unhealthy: results.filter((r) => r.status === "unhealthy").length,
  };

  const liveness = results.length > 0; // App is running
  const readiness = summary.unhealthy === 0; // All critical services ready

  return {
    liveness,
    readiness,
    timestamp: new Date().toISOString(),
    checks: results,
    summary,
  };
}
