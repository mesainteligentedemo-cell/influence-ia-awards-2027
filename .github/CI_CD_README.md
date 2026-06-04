# CI/CD Pipeline for INFLUENCE-IA-AWARDS-2027

## Overview

This repository uses GitHub Actions for automated testing, building, and deployment to Vercel.

## Workflow Triggers

- **Push to main/master:** Full CI/CD pipeline (lint → build → deploy)
- **Push to develop:** Testing only (lint → build, no deploy)
- **Pull Request:** Testing only (lint → build, no deploy)

## Pipeline Stages

### 1. Lint & Type Check
- Runs on Node.js 18.x and 20.x
- Executes `npm run lint`
- Runs TypeScript compiler (`tsc --noEmit`)
- Fails PR if lint/type errors exist

### 2. Build
- Only runs after Lint passes
- Creates optimized Next.js build
- Uploads artifacts for deployment

### 3. Deploy to Vercel
- Triggers only on `push` to `main` branch
- Uses Vercel CLI for deployment
- Deploys to production

### 4. Health Check & Rollback
- Waits 30 seconds for deployment
- Checks `/api/health` endpoint
- Auto-rollback if health check fails

## Required Secrets

Configure these in GitHub:
- `Settings > Secrets and variables > Actions`

```
VERCEL_TOKEN                    # Vercel API token
VERCEL_ORG_ID                   # Your Vercel Organization ID
VERCEL_PROJECT_ID_INFLUENCE     # Project ID from Vercel
```

### API Keys (Optional for local dev)
Store sensitive keys in `.env.local` locally, but in GitHub Secrets for CI:

```
ELEVENLABS_API_KEY              # ElevenLabs TTS
OPENROUTER_API_KEY              # OpenRouter LLM
SLACK_WEBHOOK_URL               # Slack notifications
```

See [GITHUB_SECRETS_SETUP.md](../../GITHUB_SECRETS_SETUP.md) for detailed instructions.

## Local Testing

### Pre-flight checks
```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

### Test the workflow locally with act
```bash
# Install act: https://github.com/nektos/act
brew install act

# Run the workflow locally
act push \
  -s VERCEL_TOKEN=your_token \
  -s VERCEL_ORG_ID=your_org_id \
  -s VERCEL_PROJECT_ID_INFLUENCE=your_project_id
```

## Monitoring Deployments

### View workflow runs
1. Go to GitHub repository
2. Click "Actions" tab
3. Select workflow run to see detailed logs

### View Vercel deployments
1. Go to https://vercel.com/projects
2. Click on INFLUENCE-IA-AWARDS-2027
3. View deployment history and logs

## Troubleshooting

### Build fails with "Cannot find module"
```bash
npm ci  # Install dependencies from lock file
npm run build
```

### Lint errors
```bash
npm run lint -- --fix  # Auto-fix formatting issues
git add .
git commit -m "fix: lint issues"
```

### Type errors
```bash
npx tsc --noEmit  # Check TypeScript errors
# Fix type issues in your code
```

### Deploy fails: "Missing VERCEL_TOKEN"
- Verify secret name is exactly `VERCEL_TOKEN`
- Check that token hasn't expired
- Regenerate token at https://vercel.com/account/tokens

### Health check fails, rollback triggered
- Check Vercel logs: https://vercel.com/projects
- Verify `/api/health` endpoint is responding
- Check for runtime errors in deployment

## Best Practices

1. **Always test locally first**
   ```bash
   npm ci && npm run lint && npx tsc --noEmit && npm run build
   ```

2. **Write descriptive commit messages**
   ```
   feat: add awards submission form
   fix: resolve animation performance issue
   ```

3. **Use feature branches for large changes**
   ```bash
   git checkout -b feature/my-feature
   # Develop and test
   # Create PR for review
   # Merge only after all checks pass
   ```

4. **Monitor after deployment**
   - Check Vercel dashboard for green status
   - Test the app manually
   - Monitor error logs in Vercel

## Environment Variables

### Public variables (can be in code)
- `NEXT_PUBLIC_N8N_WEBHOOK_BASE` → n8n webhook URL
- `ELEVENLABS_VOICE_ID` → Voice ID
- `ELEVENLABS_MODEL_ID` → Model ID (eleven_v3)

### Private variables (use GitHub Secrets)
- `ELEVENLABS_API_KEY` → Store in GitHub Secrets
- `OPENROUTER_API_KEY` → Store in GitHub Secrets
- `SLACK_WEBHOOK_URL` → Store in GitHub Secrets (optional)

### Build-time variables
- `NEXT_PUBLIC_ENVIRONMENT` → Set automatically (production/staging)

## Rollback

If deployment causes issues:

**Automatic:** Health check failure triggers automatic rollback
**Manual:** 
1. Go to Vercel dashboard
2. Deployments tab
3. Find the previous good deployment
4. Click "Promote to Production"

## Performance Targets

- **Lint:** < 30 seconds
- **Type check:** < 1 minute
- **Build:** < 5 minutes
- **Deploy:** < 2 minutes
- **Health check:** 200 OK within 30 seconds

## Support

- GitHub Actions Docs: https://docs.github.com/en/actions
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- TypeScript Docs: https://www.typescriptlang.org/docs/
