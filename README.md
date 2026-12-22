# VSPH Lead Intelligence

Standalone local-first business intelligence for discovering, investigating and reviewing evidence-backed opportunities for VSPH, starting with website modernization.

v0.3 proposes a discovery-first dashboard, searchable skill-driven workspace, ranked result cards, contextual company intelligence and optional conversational assistance. The bounded research harness remains the engine. A2UI is an optional feasibility candidate, not a selected dependency.

- [START](START.md) — contributor and agent entry point
- [Documentation index](docs/01_INDEX.md)
- [STATE](STATE.md) — actual milestone and outstanding gates
- [TCT backlog and one-PR workflow](docs/tickets/README.md)

Existing M0 synthetic probes are not production implementation. No live source, model or production authorization is implied.

## Local live discovery

In Discover, open **Research** to use Hardik's agent runtime for live business discovery.
Stored search and recorded research are unchanged. Live results are returned for review
and are not automatically saved. Live discovery is disabled by default and not supported
in production.

From the project root, run `uv sync`, `npm ci --prefix frontend`,
`uv run playwright install chromium`, and `npm run dev --prefix frontend`.
The runtime also needs an operator-managed SearXNG instance with JSON search enabled
(`SEARXNG_URL`, default `http://127.0.0.1:8888`). Linux may need Chromium's system dependencies.

Before enabling live runs, independently enforce and verify network egress isolation for
both the runtime and Chromium. The stock SearXNG Docker settings do not establish this
boundary. On a trusted local instance, `VSPH_LIVE_DISCOVERY_LOCAL_ENABLED=1` opts in and
`VSPH_LIVE_DISCOVERY_EGRESS_ISOLATED=1` attests to the operator's verification; neither flag
sets up isolation. Do not expose the local server via a tunnel or reverse proxy.

Discover uses a server-selected Groq model in native mode, with no automatic provider fallback.
After confirming your account's Free plan, use `VSPH_GROQ_FREE_PLAN_CONFIRMED=1` and
`GROQ_API_KEY`. Keep credentials only in server settings or the untracked root `.env`,
never in browser-facing variables or Git. Live runs send the query to the search engine and
the query and public-source excerpts to the model provider.

The standalone `/experiment/agent` workbench retains experimental provider selection behind
the same local and egress gates. The superseded `/experiment/api/search` execution route now
returns HTTP 410. Its prototype source is kept for reference.
