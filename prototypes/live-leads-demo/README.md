# Browser-based live lead demo

Demo branch only. From the repository root:

```powershell
uv sync --locked --extra test
uv run --locked --extra test playwright install chromium
$env:VSPH_DEMO_WEBSITE_RESEARCH = "1"
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Open http://127.0.0.1:8877. No Tavily or other search API key needed. Optional Groq key enables extraction of public decision-maker names/roles from corroborated homepage text. Set it in the current terminal only if approved:

```powershell
$env:GROQ_API_KEY = [System.Net.NetworkCredential]::new("", (Read-Host "Groq API key" -AsSecureString)).Password
```

Without Groq, business/contact fields are extracted deterministically, and people remain unknown. Run the original application on this branch with `npm run dev:app`. Main is unchanged.

Supported queries use a category and a single Indian city, with optional phrases such as 'Find me' or 'small': dental clinics, clinics, hospitals, restaurants, cafes, hotels, gyms, software companies, law firms, pharmacies, salons, bakeries. Private.coffee Overpass explicitly permits commercial use (https://overpass.private.coffee/). The demo searches an approximate 16 km by 16 km bounding box around the centre for Mumbai, Lucknow, Gorakhpur, Delhi, Bengaluru/Bangalore and Noida, avoiding geometry distance calculation and the national area lookup; other cities use the existing 12 km mapped-centre query. Queries use the provider's default memory allowance and request tags only, not geometry. The server terminal records response status, type, size and bounded runtime remarks; incomplete responses remain failures, not empty searches. Results are capped at 10, not exhaustive. A source failure starts a 30-second cooldown; no automatic retries or endpoint rotation. The provider has no availability guarantee. 'Small hotels in Mumbai' prioritizes mapped hotels reporting at most 50 rooms (a demo-defined preference, using the OSM rooms or capacity:rooms tags), excludes hotels reporting more than 50 when the room count is unambiguous, and labels unknown/conflicting sizes explicitly. This is not independent verification of hotel size. For other supported categories, 'small' is accepted but size is explicitly unfiltered. Unsupported categories are rejected before spending the demo search budget. OpenStreetMap attribution is displayed. No Nominatim, direct Google search/Maps scraping, or social login automation. Maps links are navigation only. OSM fields may be stale, missing or incorrect.

Each explicitly submitted search makes at most one bounded Overpass query, then optionally checks up to four mapped business homepages. Browser receives static snapshots via a public-IP-pinned HTTP(S) transport, checks robots, does not follow redirects, and runs offline with page JS disabled and subrequests blocked. Dynamic sites, redirected URLs, uncorroborated identities and blocked sites may be skipped. Use only where site terms and organization policy permit; browser automation does not authorize scraping. No private contact guessing, no outreach, no storage, no silent fictional fallback. Public business contacts only; validate source associations manually. No independent source approval or production readiness inferred.

Optional Groq sends query/public website text to its API, at most once per search. Use only if model processing and charges are approved. Maximum 12 searches per process.

Offline checks (no external requests):

```powershell
uv run --locked --extra test python prototypes/live-leads-demo/server.py --self-test
```

Source: https://dev.overpass-api.de/overpass-doc/en/preface/commons.html ; https://www.openstreetmap.org/copyright ; https://playwright.dev/python/docs/network . Live provider, browser sandbox and Windows runtime checks require owner execution. No existing app code, tickets, database or migrations changed; package.json changes demo launch command only.

The demo and Groq probe now load the root `.env` using `uv run --env-file .env`. See `.env.example` for supported settings; never commit real credentials. Existing terminal environment variables override file values. The live discovery route still uses Overpass; see GROQ_SEARCH.md for the separate capability probe.
