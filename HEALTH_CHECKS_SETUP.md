# Health Checks System — Setup & Quick Start

## Files Created

```
lib/
├── health.ts                    # Core health check logic
├── slack-alerts.ts              # Slack notifications
└── health-monitor.ts            # Background monitoring

app/api/
├── health/route.ts              # GET /api/health endpoint
├── health/monitor/route.ts      # GET /api/health/monitor control
└── (auto-created health/ dir)

app/status/
└── page.tsx                     # Public dashboard

components/
└── HealthMonitorInit.tsx        # Client initializer

docs/
└── ARCHITECTURE_HEALTH_CHECKS.md # Detailed architecture

__tests__/
└── health.test.ts              # Test suite

scripts/
└── test-health.sh              # Testing script

Root:
├── HEALTH_CHECKS.md             # Main documentation
├── HEALTH_CHECKS_SETUP.md       # This file
├── .env.local.example           # Env var template
└── vercel.json                  # Vercel cron config
```

## Setup Instructions

### 1. Environment Configuration

Copy `.env.local.example` to `.env.local` and fill in:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local`:

```bash
ELEVENLABS_API_KEY=sk_87d5a7899d6c489c94232248c4880a0c4fe317adb3701e67
ELEVENLABS_VOICE_ID=iDEmt5MnqUotdwCIVplo
ELEVENLABS_MODEL_ID=eleven_v3

# Get Slack webhook from: https://api.slack.com/messaging/webhooks
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T00000000/B00000000/XXXX
SLACK_ALERT_CHANNEL=#infrastructure-alerts
```

### 2. Slack Setup

1. Go to your Slack workspace settings
2. Navigate to "Apps and integrations" → "Incoming Webhooks"
3. Click "Create New Webhook"
4. Select channel: `#infrastructure-alerts` (or create it)
5. Copy the Webhook URL to `.env.local`

### 3. Local Testing

```bash
# Start dev server
npm run dev

# In another terminal, test health checks
./scripts/test-health.sh http://localhost:3000

# Or manually:
curl http://localhost:3000/api/health | jq

# Check monitor status
curl "http://localhost:3000/api/health/monitor?action=status" | jq

# View dashboard
open http://localhost:3000/status
```

### 4. Production Setup (Vercel)

1. Add env vars to Vercel project settings:
   - `SLACK_WEBHOOK_URL`
   - `SLACK_ALERT_CHANNEL`
   - Keep `ELEVENLABS_API_KEY` already configured

2. Deploy with `vercel.json` (already includes cron config):
   ```bash
   git add .
   git commit -m "Add health checks system"
   git push
   ```

3. Verify crons in Vercel dashboard:
   - `/api/health` runs every 5 minutes
   - `/api/health/monitor?action=start` runs daily at midnight

## Usage

### Health Check Endpoint

```bash
# Get full status (liveness + readiness)
curl https://influence-ia-awards-2027.vercel.app/api/health

# Returns 200 if ready, 503 if degraded, 500 if down
```

### Monitor Control

```bash
# Start monitoring
curl "https://app.com/api/health/monitor?action=start"

# Stop monitoring
curl "https://app.com/api/health/monitor?action=stop"

# Check monitor status
curl "https://app.com/api/health/monitor?action=status"
```

### Public Dashboard

```
https://influence-ia-awards-2027.vercel.app/status
```

Features:
- Real-time service status
- Latency metrics
- Auto-refresh (10s polling)
- Color-coded health indicators

## Services Monitored

| Service | Endpoint | Timeout | Critical |
|---------|----------|---------|----------|
| ElevenLabs | api.elevenlabs.io/v1/models | 5s | ✅ |
| Agenda | localhost:3000/api/agenda/health | 3s | ✅ |
| MCP Stitch | localhost:3001/health | 3s | ❌ |
| MCP Playwright | localhost:3002/health | 3s | ❌ |
| MCP Context7 | localhost:3003/health | 3s | ❌ |

## Alert Examples

### Status Change Alert
```
⚠️ Alerta de Salud del Sistema

Estado: No Listo
Servicios Sanos: 4/5

Servicios No Disponibles:
• elevenlabs: Could not reach ElevenLabs

Servicios Degradados:
• agenda: 5234ms
```

### Recovery Alert
```
✅ Sistema Recuperado

Estado: Listo
Servicios Sanos: 5/5
```

### Detailed Report (every 4h)
```
📊 Reporte de Salud del Sistema

elevenlabs: healthy (234ms)
agenda: healthy (1234ms)
mcp-stitch: healthy (45ms)
mcp-playwright: healthy (67ms)
mcp-context7: healthy (123ms)
```

## Troubleshooting

### "SLACK_WEBHOOK_URL is not configured"
→ Check `.env.local` has the webhook URL

### Alerts not sending
→ Verify webhook URL is valid:
```bash
curl -X POST -H 'Content-type: application/json' \
  --data '{"text":"Test"}' \
  $SLACK_WEBHOOK_URL
```

### Monitor not running
→ Check monitor status:
```bash
curl "http://localhost:3000/api/health/monitor?action=status"
```

### ElevenLabs timeout
→ Check API key in `.env.local` is correct
→ Verify network connectivity to api.elevenlabs.io

### Local MCP servers not found
→ Start MCP servers on ports 3001-3003
→ Or remove from HEALTH_CHECK_CONFIG in `lib/health.ts`

## Next Steps

1. ✅ System is running locally — test with `./scripts/test-health.sh`
2. ✅ Deploy to Vercel and set env vars
3. ⏳ Add Firestore health check (requires Firebase init)
4. ⏳ Add PagerDuty escalation for critical failures
5. ⏳ Build Prometheus/Grafana dashboard for metrics

## Files to Modify (if needed)

- **lib/health.ts** — Add/remove services in HEALTH_CHECK_CONFIG
- **lib/health-monitor.ts** — Adjust check intervals or alert thresholds
- **lib/slack-alerts.ts** — Customize alert format or channel
- **app/status/page.tsx** — Customize dashboard styling

## Support

For issues or questions:
1. Check HEALTH_CHECKS.md for full documentation
2. Check docs/ARCHITECTURE_HEALTH_CHECKS.md for deep dive
3. Run tests: `npm test -- __tests__/health.test.ts`
4. Check server logs: `npm run dev`
