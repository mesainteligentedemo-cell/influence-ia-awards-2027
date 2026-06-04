# Health Checks System — Influence IA Awards 2027

Sistema robusto de monitoreo de salud (liveness + readiness) para todas las APIs y MCP servers con alertas Slack integradas.

## Estructura

```
lib/
├── health.ts              # Core health check logic
├── slack-alerts.ts        # Notificaciones a Slack
└── health-monitor.ts      # Monitor en background

app/api/
├── health/route.ts        # GET /api/health (liveness + readiness)
└── health/monitor/route.ts # GET /api/health/monitor (control del monitor)

components/
└── HealthMonitorInit.tsx  # Client-side initialization
```

## Endpoints

### GET /api/health
**Liveness + Readiness check**

Retorna el estado completo de todos los servicios.

```bash
curl https://influence-ia-awards-2027.vercel.app/api/health
```

**Response (200 OK):**
```json
{
  "liveness": true,
  "readiness": true,
  "timestamp": "2024-01-10T15:30:45.123Z",
  "checks": [
    {
      "service": "elevenlabs",
      "status": "healthy",
      "latency": 234,
      "timestamp": "2024-01-10T15:30:45.123Z"
    },
    {
      "service": "agenda",
      "status": "degraded",
      "latency": 5001,
      "timestamp": "2024-01-10T15:30:45.123Z",
      "error": "Timeout"
    },
    {
      "service": "mcp-stitch",
      "status": "healthy",
      "latency": 45,
      "timestamp": "2024-01-10T15:30:45.123Z"
    },
    {
      "service": "mcp-playwright",
      "status": "healthy",
      "latency": 67,
      "timestamp": "2024-01-10T15:30:45.123Z"
    },
    {
      "service": "mcp-context7",
      "status": "healthy",
      "latency": 123,
      "timestamp": "2024-01-10T15:30:45.123Z"
    }
  ],
  "summary": {
    "healthy": 4,
    "degraded": 1,
    "unhealthy": 0
  }
}
```

**Response (503 Service Unavailable):**
Si algún servicio crítico está down, la app retorna 503 pero incluye detalles.

---

### GET /api/health/monitor?action=[start|stop|status]

**Inicia/detiene/consulta el estado del monitor en background.**

#### Start Monitor
```bash
curl "https://influence-ia-awards-2027.vercel.app/api/health/monitor?action=start&interval=30000&reportInterval=14400000"
```

**Parámetros:**
- `interval` (ms): frecuencia de checks (default: 30000 = 30s)
- `reportInterval` (ms): frecuencia de reportes detallados (default: 14400000 = 4h)

**Response:**
```json
{
  "message": "Monitor started",
  "state": {
    "isRunning": true,
    "lastCheckTime": 1705000445123,
    "consecutiveFailures": 0
  }
}
```

#### Stop Monitor
```bash
curl "https://influence-ia-awards-2027.vercel.app/api/health/monitor?action=stop"
```

#### Check Status
```bash
curl "https://influence-ia-awards-2027.vercel.app/api/health/monitor?action=status"
```

---

## Configuración

### Variables de Entorno

Agregar a `.env.local`:

```bash
# ElevenLabs (ya configurado)
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=iDEmt5MnqUotdwCIVplo

# Slack Webhooks para alertas
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX
SLACK_ALERT_CHANNEL=#infrastructure-alerts
```

### Obtener Slack Webhook URL

1. Ve a tu Slack workspace → Settings → Apps & integrations
2. Busca "Incoming Webhooks" o crea una nueva app
3. Authoriza la app en el canal `#infrastructure-alerts`
4. Copia el Webhook URL y agrégalo a `.env.local`

---

## Servicios Monitoreados

### 1. **ElevenLabs** (TTS API)
- **Endpoint:** `https://api.elevenlabs.io/v1/models`
- **Timeout:** 5s
- **Check:** GET de lista de modelos
- **Crítico:** Sí (impacta voice mode)

### 2. **Agenda.js** (Job Scheduler)
- **Endpoint:** `http://localhost:3000/api/agenda/health`
- **Timeout:** 3s
- **Check:** Health endpoint local
- **Crítico:** Sí (impacta automatización)

### 3. **MCP Stitch**
- **Endpoint:** `http://localhost:3001/health`
- **Timeout:** 3s
- **Crítico:** No (graceful degradation)

### 4. **MCP Playwright**
- **Endpoint:** `http://localhost:3002/health`
- **Timeout:** 3s
- **Crítico:** No (graceful degradation)

### 5. **MCP Context7**
- **Endpoint:** `http://localhost:3003/health`
- **Timeout:** 3s
- **Crítico:** No (graceful degradation)

### Firestore
- **Status:** Requiere inyección de instancia de Firebase
- **TODO:** Refactor para integrar checks de Firestore

---

## Estados de Salud

### Liveness (¿Está viva la app?)
- ✅ **True:** La app está corriendo
- ❌ **False:** La app no responde

### Readiness (¿Está lista para recibir tráfico?)
- ✅ **True:** Todos los servicios están healthy
- ⚠️ **False:** Algún servicio está degraded o unhealthy

### Status por Servicio
- **healthy** (verde): Responde en <timeout
- **degraded** (naranja): Responde pero lento (>timeout) o con status 4xx
- **unhealthy** (rojo): No responde o error 5xx

---

## Alertas Slack

### Cuándo se envía una alerta

1. **Cambio de readiness:** Cuando el sistema pasa de Ready → Not Ready o viceversa
2. **Failures acumulados:** Después de 3 fallos consecutivos (escalación)
3. **Reporte periódico:** Cada 4 horas (configurable)
4. **Cooldown:** 5 minutos entre alertas del mismo tipo (evita spam)

### Formato de alerta

**Status Change:**
```
⚠️ Alerta de Salud del Sistema

Estado: No Listo
Servicios Sanos: 4/5

Servicios No Disponibles:
• elevenlabs: Could not reach ElevenLabs

Servicios Degradados:
• agenda: 5234ms
```

**Reporte Detallado (cada 4h):**
```
📊 Reporte de Salud del Sistema

elevenlabs: healthy (234ms)
agenda: healthy (1234ms)
mcp-stitch: healthy (45ms)
mcp-playwright: healthy (67ms)
mcp-context7: healthy (123ms)
```

---

## Integración con Vercel Cron

Para ejecutar checks cada 5 minutos en producción, crea un cron job en Vercel:

```json
// vercel.json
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

---

## Desarrollo Local

### 1. Iniciar app y monitor
```bash
npm run dev
# En otra terminal
curl "http://localhost:3000/api/health/monitor?action=start"
```

### 2. Ver estado de un check
```bash
curl http://localhost:3000/api/health | jq '.checks[] | select(.service == "elevenlabs")'
```

### 3. Ver estado del monitor
```bash
curl "http://localhost:3000/api/health/monitor?action=status" | jq
```

### 4. Simular servicio down
```bash
# Apaga ElevenLabs o algún MCP server
curl http://localhost:3000/api/health
# Verás "unhealthy" en ese servicio
# Slack recibirá una alerta
```

---

## Próximos Pasos (TODO)

- [ ] Agregar Firestore health check con inyección de instancia
- [ ] Integrar PagerDuty para escaladas críticas
- [ ] Dashboard de visualización de health checks
- [ ] Métricas de latencia histórica (Prometheus/Grafana)
- [ ] Retry logic con exponential backoff para checks
- [ ] Tests para cada health check
- [ ] Rate limiting en `/api/health` para evitar abuso
