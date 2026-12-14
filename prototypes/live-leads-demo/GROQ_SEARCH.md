# Groq native web-search capability probe

The user requested a research agent with web search and browser access, not city snapshot preparation or another paid search subscription. This probe uses the documented Groq GPT-OSS browser_search built-in tool, which runs on Groq's infrastructure (Exa-powered), not local Chromium. It needs the existing Groq key only, but free-plan access to this specific tool and quota must be verified. No promise of unlimited free commercial usage. No automatic paid fallback.

Copy the root `.env.example` to `.env` once (do not overwrite an existing file), edit locally, and enter your Groq key. Confirm the key belongs to a Free-tier organization at https://console.groq.com/settings/billing before changing `VSPH_GROQ_FREE_PLAN_CONFIRMED` to `1`. Never commit or share `.env`. Both demo npm commands load it with uv; existing process environment variables take precedence.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm run search:probe -- --self-test
npm run search:probe
```

The live command sends a single public business query to Groq, no automatic retries. It outputs provider-reported research and source links for inspection, not verified lead records. The existing demo UI has not been switched to this backend. No credentials or hidden reasoning are printed. The app's later structured extraction must account for the tool's documented incompatibility with structured outputs. Local Playwright can inspect permitted official websites independently. Do not automate access to disallowed sources, logins, CAPTCHA bypass or outreach.

References: https://console.groq.com/docs/tool-use/built-in-tools/browser-search ; https://console.groq.com/docs/rate-limits ; https://console.groq.com/docs/billing-faqs ; https://github.com/browser-use/browser-use .

No live provider test was executed by the authoring agent. This is intentionally a narrow capability check following the prior Overpass endpoint failures.

Transport: the operator verified ordinary inference with the official Groq Python SDK after urllib returned Cloudflare 1010. The probe now uses that SDK via uv's temporary dependency overlay (`--with groq`), without modifying the main project lockfile. Browser-search entitlement and free-tier limits remain unverified. The existing UI and legacy extraction transport remain unchanged.

Update: operator verified the minimal native browser-search request; the probe uses that request parameter set. The demo route uses the same SDK and request shape with a candidate-format prompt. Live integration and commercial free-tier suitability still require verification. See README.md.
