# Live lead research demo — Groq browser search + optional local Chromium

The operator successfully tested the minimal GPT-OSS 20B hosted browser_search request with the official Groq SDK. The active discovery route uses no Tavily, Overpass request or downloaded city dataset. Previous Overpass functions remain as legacy helpers/offline regression fixtures.

## Start

Keep GROQ_API_KEY in the ignored root .env. Confirm the organization is on Free plan and set VSPH_GROQ_FREE_PLAN_CONFIRMED=1. This flag records operator confirmation; it does not verify billing or prevent charges on a paid account.

Run npm run test:demo then npm run dev. Open http://127.0.0.1:8877. Public business search phrases are accepted (3–240 characters). Up to five candidates per request, up to 12 requests per server process, zero automatic retries, no paid fallback. One hosted API request may execute multiple internal search calls. Hosted search is Exa-powered, not local. Free limits apply; no guarantee of unlimited free commercial searches.

The model receives a plain-text JSON formatting instruction with the same minimal request parameters as the successful operator test. Enforced structured outputs are incompatible with browser search. Malformed or truncated responses fail closed rather than generating fake candidates. Model-reported source URLs and quotes are not independently verified. Directory URLs are rejected as official websites. Unknown fields stay absent; no private email guesses. Human review required before business use.

Optional local inspection: VSPH_DEMO_WEBSITE_RESEARCH=1 enables bounded robots-aware public HTTP fetches and offline Chromium inspection of up to four reported official websites, where access and terms permit. No scripts, redirects, direct social scraping, logins or CAPTCHA bypass. Observed contacts distinguished from search-reported fields. Corroborating a name does not guarantee identity. Maps links are navigation only. No outreach, storage or export.

If Chromium is missing: uv run --locked --extra test playwright install chromium. Main app remains available via npm run dev:app. SDK via temporary uv overlay, not locked project dependency. Live integration not yet tested by authoring agent. Official docs: https://console.groq.com/docs/tool-use/built-in-tools/browser-search and https://console.groq.com/docs/rate-limits.
