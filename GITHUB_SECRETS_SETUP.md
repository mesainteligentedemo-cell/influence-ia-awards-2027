# GitHub Secrets Configuration Guide

## Overview
Este documento describe los secretos que deben configurarse en GitHub para que los workflows de CI/CD funcionen correctamente.

## Configuration Steps

### 1. Vercel Integration Secrets
Ve a `Settings > Secrets and variables > Actions` y agrega:

```
VERCEL_TOKEN                    → Token personal de Vercel (https://vercel.com/account/tokens)
VERCEL_ORG_ID                   → Tu Vercel Org ID
VERCEL_PROJECT_ID_INFLUENCE     → Project ID de INFLUENCE-IA-AWARDS-2027 en Vercel
```

**Cómo obtenerlos:**

1. Vercel Token:
   - Ir a https://vercel.com/account/tokens
   - Crear "New Token" (scope: Full Account)
   - Copiar el token

2. Organization ID:
   - Ir a https://vercel.com/account/settings
   - Bajo "General", encontrar "Organization ID"

3. Project ID:
   - Ir a tu proyecto en Vercel
   - En Settings > General
   - Encontrar "Project ID"

### 2. API Keys (Environment Variables)
Los siguientes secretos deben estar en GitHub Secrets:

```
ELEVENLABS_API_KEY              → ElevenLabs API key (privado)
OPENROUTER_API_KEY              → OpenRouter API key (privado)
SLACK_WEBHOOK_URL               → Slack webhook para notificaciones
```

Y estos pueden estar en .env.local o como secrets:

```
NEXT_PUBLIC_N8N_WEBHOOK_BASE    → n8n webhook URL (puede ser público)
ELEVENLABS_VOICE_ID             → Voice ID (puede ser público)
ELEVENLABS_MODEL_ID             → Model ID (puede ser público)
```

### 3. Optional Monitoring Secrets
Para CI/CD avanzado (opcional):

```
CODECOV_TOKEN                   → Token de codecov.io para coverage reports
```

## GitHub UI Steps

1. Ve a tu repositorio en GitHub
2. Settings > Secrets and variables > Actions
3. Click "New repository secret"
4. Ingresa Name y Value
5. Click "Add secret"

## Environment Variables en el Workflow

En el workflow, accede a los secretos así:

```yaml
env:
  ELEVENLABS_API_KEY: ${{ secrets.ELEVENLABS_API_KEY }}
  OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
```

## Rollout Checklist

- [ ] VERCEL_TOKEN configurado
- [ ] VERCEL_ORG_ID configurado
- [ ] VERCEL_PROJECT_ID_INFLUENCE configurado
- [ ] ELEVENLABS_API_KEY configurado
- [ ] OPENROUTER_API_KEY configurado
- [ ] SLACK_WEBHOOK_URL configurado (opcional)
- [ ] Hacer un commit a main para triggear el workflow
- [ ] Verificar en Actions que todo pasó
- [ ] Confirmar en https://influence-ia-awards-2027.vercel.app que está live

## Troubleshooting

**Error: "Missing VERCEL_TOKEN"**
→ Asegurate que el secret está exactamente named como en el workflow

**Error: "Project not found"**
→ Verifica que VERCEL_PROJECT_ID_INFLUENCE es correcto en Vercel UI

**Error: "Unauthorized"**
→ Regenera el Vercel token

**Error: "API key invalid"**
→ Verifica que la API key de ElevenLabs/OpenRouter es correcta

## Security Notes

- Nunca comitees .env.local o secretos en el repo
- Los secrets en GitHub están encriptados
- Solo pueden ser leídos en el contexto de un workflow
- Los valores nunca se muestran en logs
