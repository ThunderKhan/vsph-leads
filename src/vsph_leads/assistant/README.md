# Contextual assistant (TCT-021)

Optional context-aware assistant: explain stored evidence, compare leads, and draft
a research plan through the same preflight; conventional fallback. Read-only; no
provider, no writes, no new provider unless separately configured.

## Seam

- `AssistantService.turn(request)` resolves company/run IDs server-side, then
  returns a deterministic `TurnResponse` with facts, inference, unknowns, citations
  and an optional draft skill input. No model call, no write, no budget change.
- `POST /api/assistant/turn`. Intents: `lookup`, `explain`, `compare`, `draft`,
  `unsupported`. Statuses: `ok`, `ambiguous`, `provider_unavailable`,
  `unsupported`, `error`.
- Draft research is gated behind provider availability (OpenAI/Ollama via
  provider_settings, TCT-010). With no provider configured, the assistant reports
  `provider_unavailable`; it never silently falls back.

## Scope

Synthetic scope only. Ephemeral session; no migration or new contract. Unknown is
first-class; the assistant distinguishes facts, inference and unknowns and never
fabricates source or purchase intent.
