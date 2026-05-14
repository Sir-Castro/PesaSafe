# ScamShield — AI Scam/Fraud Detector for Mobile Money

An AI-powered mobile app that detects M-PESA scams, fake payment screenshots, suspicious calls, and verifies transactions. Uses GPT-5.4 with vision to analyze potential fraud.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/mobile run dev` — run the Expo app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY` — auto-provisioned by Replit AI Integrations

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) with expo-router
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI GPT-5.4 (text + vision) via Replit AI Integrations
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo React Native app
- `artifacts/api-server/` — Express API server
- `artifacts/api-server/src/routes/detect.ts` — Scam detection route handlers
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/api-zod/` — Generated Zod schemas
- `lib/api-client-react/` — Generated React Query hooks
- `lib/integrations-openai-ai-server/` — OpenAI SDK client wrapper
- `artifacts/mobile/contexts/HistoryContext.tsx` — Local scan history (AsyncStorage)

## Architecture decisions

- All AI analysis goes through the Express backend so API keys stay server-side
- Scan history is stored in AsyncStorage (client-only, no DB needed for history)
- GPT-5.4 vision is used for fake screenshot detection (base64 image sent to backend)
- Response size capped at 1024 tokens for fast analysis
- 20MB body limit on Express to support high-res screenshot uploads

## Product

- **Message Scanner**: Paste any M-PESA SMS to detect scam patterns
- **Screenshot Detector**: Upload a payment screenshot; AI vision checks for Photoshop artifacts, edited amounts, wrong branding
- **Call Reporter**: Describe a suspicious call to get a scam risk assessment
- **Transaction Verifier**: Enter transaction code + amount to verify legitimacy
- **History**: Local scan history with expandable results

## User preferences

_Populate as you build._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- expo-file-system version should stay at `~19.0.22` to match Expo SDK version
- The call tab (`/call`) is a hidden tab — it's navigated to from the home screen quick action, not the tab bar

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
