# Health Check System Architecture

## Overview

Sistema completo de monitoreo que verifica el estado operacional de la aplicación y sus dependencias externas, con alertas automáticas a Slack.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Influence IA Awards 2027                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Client Browser (HealthMonitorInit)                       │  │
│  │  • Inicia monitor en background al cargar la app         │  │
│  └────────────────┬────────────────────────────────────────┘  │
│                   │ GET /api/health/monitor?action=start       │
│  ┌────────────────▼────────────────────────────────────────┐  │
│  │  API Routes                                              │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │  GET /api/health                                         │  │
│  │   └─ runHealthChecks() + sendHealthAlert()              │  │
│  │                                                           │  │
│  │  GET /api/health/monitor?action=[start|stop|status]     │  │
│  │   └─ startHealthMonitor() / stopHealthMonitor()         │  │
│  └────────────────┬────────────────────────────────────────┘  │
│                   │                                             │
│  ┌────────────────▼────────────────────────────────────────┐  │
│  │  Health Check Engine (lib/health.ts)                    │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │                                                           │  │
│  │  checkElevenLabs()       ┐                               │  │
│  │  checkAgenda()           │ Parallel execution            │  │
│  │  checkMcpServer()        │ (Promise.all)                 │  │
│  │  checkMcpServer()        ┘                               │  │
│  │  checkMcpServer()                                        │  │
│  │                                                           │  │
│  │  Returns: HealthStatus {                                 │  │
│  │    liveness: boolean                                     │  │
│  │    readiness: boolean                                    │  │
│  │    checks: HealthCheckResult[]                           │  │
│  │    summary: { healthy, degraded, unhealthy }           │  │
│  │  }                                                        │  │
│  └────────────────┬────────────────────────────────────────┘  │
│                   │                                             │
│                   ├──────────────────────┬────────────────────┤
│                   │                      │                    │
│         (Check Results)     (Alert Trigger)      (Monitor State)
│                   │                      │                    │
│  ┌────────────────▼──┐  ┌───────────────▼──┐  ┌──────────────▼─┐
│  │ /status Dashboard │  │ Slack Alerts     │  │  Background    │
│  │ • HTML Page       │  │                  │  │  Monitoring    │
│  │ • Real-time       │  │ • sendHealthAlert│  │                │
│  │   updates (10s)   │  │ • sendDetailedReport  │  • Periodic   │
│  └───────────────────┘  │                  │  │    checks      │
│                         │ • Cooldown: 5m   │  │  • Escalation  │
│                         │ • Retry: Failed  │  │  • Reports     │
│                         └──────────────────┘  └────────────────┘
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/fetch calls
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    ┌───▼────┐         ┌─────▼─────┐       ┌──────▼─────┐
    │External│         │Local Apps │       │ Slack API  │
    │Services│         │(localhost)│       │(webhooks)  │
    └────────┘         └───────────┘       └────────────┘
        │                   │                       │
    ┌───▴────────┐   ┌──────┴─────────┐         ┌──┴──┐
    │ElevenLabs  │   │Agenda.js /3000 │         │#infra
    │API /v1/... │   │MCP Stitch /3001│         │alerts
    │            │   │MCP Playwright  │         │     
    │(HTTP)      │   │/3002           │         │     
    │timeout:5s  │   │MCP Context7    │         │     
    │            │   │/3003           │         │     
    └────────────┘   └────────────────┘         └─────┘
```

## Components

### 1. **lib/health.ts** — Health Check Engine

**Responsabilidad:** Ejecutar todos los checks en paralelo y retornar estado consolidado.

```typescript
interface HealthStatus {
  liveness: boolean      // ¿App está corriendo?
  readiness: boolean     // ¿Todos los servicios listos?
  checks: HealthCheckResult[]
  summary: { healthy, degraded, unhealthy }
}

async function runHealthChecks(): Promise<HealthStatus>
```

**Servicios chequeados:**

| Service | Type | Timeout | Critical |
|---------|------|---------|----------|
| ElevenLabs | HTTP GET | 5s | Sí |
| Agenda | HTTP GET | 3s | Sí |
| MCP Stitch | HTTP GET | 3s | No |
| MCP Playwright | HTTP GET | 3s | No |
| MCP Context7 | HTTP GET | 3s | No |

**Status por servicio:**
- `healthy` (✅): Responde en <timeout
- `degraded` (⚠️): Responde lento o con 4xx
- `unhealthy` (❌): Error 5xx o timeout

### 2. **lib/slack-alerts.ts** — Notificaciones

**Responsabilidad:** Enviar alertas a Slack cuando hay cambios críticos.

```typescript
async function sendHealthAlert(
  currentStatus: HealthStatus,
  previousStatus: HealthStatus | null
)

async function sendDetailedHealthReport(
  status: HealthStatus
)
```

**Triggers de alerta:**
- Cambio de readiness (Ready → Not Ready o viceversa)
- Múltiples fallos consecutivos (escalación)
- Reporte periódico (cada 4h)
- Cooldown de 5min para evitar spam

**Formato de alerta:**
```
⚠️ Alerta de Salud del Sistema

Estado: No Listo
Servicios Sanos: 4/5

Servicios No Disponibles:
• elevenlabs: Could not reach ElevenLabs

Servicios Degradados:
• agenda: 5234ms
```

### 3. **lib/health-monitor.ts** — Monitoreo en Background

**Responsabilidad:** Ejecutar checks periódicamente y gestionar estado del monitor.

```typescript
function startHealthMonitor(
  checkInterval = 30000,
  reportInterval = 14400000
)

function stopHealthMonitor()

function getMonitorState(): MonitorState
```

**Comportamiento:**
- Ejecuta `runHealthChecks()` cada X segundos
- Detecta cambios de estado y envía alertas
- Cuenta fallos consecutivos (escalación después de 3)
- Envía reportes detallados cada X horas
- Mantiene estado global (lastStatus, isRunning, etc.)

### 4. **app/api/health/route.ts** — Liveness Endpoint

**Responsabilidad:** Endpoint público de health check con HTTP status codes semánticos.

```
GET /api/health

Response 200: Liveness ✓ + Readiness ✓
Response 503: Liveness ✓ + Readiness ✗
Response 500: Liveness ✗
```

**Incluye:**
- Estado liveness/readiness
- Detalles de cada servicio (latencia, error)
- Summary consolidado
- Timestamp ISO

### 5. **app/api/health/monitor/route.ts** — Monitor Control

**Responsabilidad:** Iniciar/detener/consultar estado del monitor en background.

```
GET /api/health/monitor?action=start
GET /api/health/monitor?action=stop
GET /api/health/monitor?action=status
```

**Parámetros:**
- `interval`: Frecuencia de checks (default: 30000ms)
- `reportInterval`: Frecuencia de reportes (default: 14400000ms)

### 6. **components/HealthMonitorInit.tsx** — Client Initializer

**Responsabilidad:** Iniciar el monitor cuando carga la app.

```typescript
// Se ejecuta una sola vez en el navegador
// Llama a /api/health/monitor?action=start
```

### 7. **app/status/page.tsx** — Public Dashboard

**Responsabilidad:** Dashboard HTML que muestra estado en tiempo real.

- Polling automático cada 10s
- Visualización de latencias
- Indicadores de color (verde/naranja/rojo)
- Toggle de auto-refresh

**URL:** `/status`

## Data Flow

### 1. Request Health Check

```
Client → GET /api/health
         ↓
    runHealthChecks()
         ↓
    Promise.all([
      checkElevenLabs(),
      checkAgenda(),
      checkMcpServer('stitch'),
      checkMcpServer('playwright'),
      checkMcpServer('context7')
    ])
         ↓
    Return HealthStatus JSON
```

### 2. Monitor Background Execution

```
HealthMonitorInit (client-side)
         ↓
GET /api/health/monitor?action=start
         ↓
startHealthMonitor() sets interval
         ↓
Every 30s:
  ├─ runHealthChecks()
  ├─ Compare with lastStatus
  ├─ If changed → sendHealthAlert()
  ├─ Count consecutive failures
  └─ Update lastStatus
         ↓
Every 4h:
  └─ sendDetailedHealthReport()
```

### 3. Alert Trigger

```
Monitor detects readiness change
         ↓
Status: Ready → Not Ready
         ↓
Send to Slack via webhook
         ↓
Slack #infrastructure-alerts:
  "⚠️ Alerta de Salud del Sistema"
  "Servicios No Disponibles: elevenlabs"
         ↓
Reset cooldown (5min)
```

## Configuration

### Environment Variables

```bash
# ElevenLabs
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=iDEmt5MnqUotdwCIVplo

# Slack Webhooks
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
SLACK_ALERT_CHANNEL=#infrastructure-alerts
```

### Vercel Crons

```json
{
  "crons": [
    {
      "path": "/api/health",
      "schedule": "*/5 * * * *"
    },
    {
      "path": "/api/health/monitor?action=start",
      "schedule": "0 0 * * *"
    }
  ]
}
```

## Error Handling

### Fetch Errors (Service Unreachable)
```
→ Status: unhealthy
→ Readiness: false (si ElevenLabs o Agenda)
→ Alert: "Could not reach {service}"
```

### Timeouts
```
→ Status: degraded (si < 5s) → unhealthy (si > timeout)
→ Readiness: false si acumula 3 fallos
→ Alert enviada en cooldown de 5min
```

### Retry Logic (TODO)
```
Implementar exponential backoff:
1st failure:  wait 1s
2nd failure:  wait 3s
3rd failure:  wait 9s
→ After 3 failures, escalate to urgent alert
```

## Performance Considerations

### Latency Budget

**Total check time:** ~5-7 segundos (en serie: ElevenLabs 5s timeout)
**Actual (paralelo):** ~max(5s, 3s, 3s, 3s, 3s) = ~5s

### Memory Usage

- **Monitor state:** ~1KB (small object)
- **Last status cache:** ~5-10KB (JSON dump)
- **Alert queue:** None (synchronous sends)

### Rate Limiting

- **Checks per minute:** Default = 2 (every 30s)
- **Alerts per 5min:** max 1 per change event
- **Reports per day:** 6 (every 4h)

## Security

### API Security

- **`/api/health`** — Public (no auth required)
- **`/api/health/monitor`** — TODO: Add API key validation
- **`/status`** — Public (no auth required)

### Slack Webhook Security

- **URL:** Stored in `SLACK_WEBHOOK_URL` (secrets)
- **Verification:** Slack signs incoming requests (todo)
- **Rate limiting:** Built-in to Slack (60 msg/min per webhook)

## Monitoring the Monitor

Cómo saber si el monitor está activo:

```bash
# Check monitor status
curl https://app.com/api/health/monitor?action=status

# View live status dashboard
open https://app.com/status

# Check Slack channel for alerts
# (if readiness changes, alert is posted)
```

## Testing

```bash
# Run test suite
npm test -- __tests__/health.test.ts

# Manual testing
./scripts/test-health.sh http://localhost:3000

# Simulate service failure
# (kill ElevenLabs, check /api/health, see alert in Slack)
```

## Roadmap

- [ ] Firestore health check integration
- [ ] PagerDuty escalation for critical failures
- [ ] Prometheus metrics export
- [ ] Grafana dashboard
- [ ] Historical latency tracking
- [ ] Smart alerting (ML-based anomaly detection)
- [ ] Circuit breaker pattern for cascading failures
- [ ] Health check profiling (identify slow endpoints)
