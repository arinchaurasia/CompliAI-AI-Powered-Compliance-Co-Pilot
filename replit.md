# CompliAI

AI-powered ASCI compliance pipeline for Indian e-commerce brands. Upload a CSV of products, run each through a 4-agent Gemini pipeline (generate → audit → correct → Hindi localise), and download legally compliant catalog copy with PDF compliance certificates.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/compliai run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Required environment secrets

- `GEMINI_API_KEY` — Google Gemini 1.5 Flash API key (required for the pipeline to run)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, wouter (routing), TanStack Query
- API: Express 5 (in-memory storage — no database)
- AI: Google Gemini 1.5 Flash (`@google/generative-ai`)
- PDF: pdfkit
- CSV parsing: csv-parse
- Streaming: Server-Sent Events (SSE)
- API codegen: Orval (from OpenAPI spec)

## Where things live

- `artifacts/compliai/src/` — React frontend
  - `pages/upload.tsx` — Upload page (drag-and-drop CSV)
  - `pages/pipeline.tsx` — Live pipeline view (SSE-driven)
  - `pages/results.tsx` — Results view (tabs per product, compliance diff, Hindi copy)
- `artifacts/api-server/src/lib/pipeline.ts` — Core pipeline logic (Gemini agents, PDF gen, in-memory job store, SSE broadcast)
- `artifacts/api-server/src/routes/pipeline.ts` — Pipeline API routes
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)

## Pipeline flow (per product)

1. Agent 1 (Generator) — Gemini produces title, description, meta tags, social caption
2. Agent 2 (Auditor) — Flags ASCI violations with flagged phrases, rules, and reasons
3. Agent 3 (Corrector) — Rewrites only the flagged phrases (if violations found)
4. Steps 2-3 repeat up to 2 correction rounds
5. Agent 4 (Hindi Localiser) — Transcreates final copy into North Indian Hindi
6. PDF certificate generated and stored in memory

## SSE events (GET /api/pipeline/:jobId/stream)

- `initial_state` — full current job state (sent immediately on connect)
- `product_update` — single product update as agents complete
- `job_complete` — all products processed
- `job_error` — fatal pipeline error

## Architecture decisions

- **In-memory storage**: Jobs and PDF buffers are stored in process memory (Map). Sufficient for the use case; a restart clears all jobs.
- **SSE over WebSockets**: Simpler for unidirectional server→client streaming with native browser support.
- **Per-product sequential processing**: Each product runs its full 4-agent pipeline before the next starts. Keeps Gemini rate limits manageable.
- **No DB**: The spec explicitly requested in-memory storage only.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `GEMINI_API_KEY` must be set or the pipeline returns a 500-level error.
- pdfkit depends on fontkit which needs `@swc/helpers` — it is installed as a direct dependency of `@workspace/api-server`.
- The OpenAPI spec does not include the SSE endpoint (`GET /pipeline/:jobId/stream`) — it is handled directly in the route with `text/event-stream` headers.
- Do NOT use `format: binary` in OpenAPI schemas — Orval generates `File`/`Blob` types that don't exist in Node.js server TypeScript.
