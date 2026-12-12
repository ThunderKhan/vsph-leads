# Isolated Groq demo branch

This branch adds an explicitly confirmed one-call Groq structured-output smoke
test to Discover > Provider settings. It is **not** a campaign provider adapter.
The model is fixed to openai/gpt-oss-20b, output capped at 512 completion
tokens. Only fictional or manually selected anonymized public website observation categories are transmitted. No
workspace data, tool calls, automatic retries, secrets in output or changes to
campaign execution. The model's labels are compared to fixed expected labels;
this is not research-quality evaluation. Real API usage may incur charges.

Before starting the server, set GROQ_API_KEY in the process environment using
a hidden prompt, and set VSPH_GROQ_DEMO_AUTHORIZED=1 only when explicitly
authorized for this one-call synthetic demo. The worker does not need the key.
Open Discover > Provider settings and select Test Groq with fictional evidence.
Stop the server and clear both variables when finished. Existing provider
settings and synthetic campaign behavior remain unchanged.

Verification: connector-authored candidate; local Git access unavailable.
Run uv run pytest tests/features/provider-settings/test_groq_demo.py -q and
npm --prefix frontend run build before demonstration. Full regression, actual
Groq request, browser verification and independent review NOT RUN. Socket and
body read deadlines are bounded but not a hard whole-operation wall clock.
Do not merge into main or treat this branch as release acceptance.

## Manual public evidence test

Select Real business — manual public evidence. Open an approved public website separately. The optional company label stays in React memory and never enters the API body. Leave mobile Not tested unless you actually inspected horizontal document overflow at 390px. No crawling, automated audit, qualification or campaign integration. No real prospect details in Git. Only coarse observation categories are sent after explicit confirmation. New runtime and browser checks NOT RUN.
