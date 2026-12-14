# Live lead discovery demo (isolated)

Run from the repository root with Python 3.12+; no additional packages or database needed.

PowerShell:

```powershell
$env:TAVILY_API_KEY = [System.Net.NetworkCredential]::new("", (Read-Host "Tavily API key" -AsSecureString)).Password
$env:GROQ_API_KEY = [System.Net.NetworkCredential]::new("", (Read-Host "Groq API key" -AsSecureString)).Password
python prototypes/live-leads-demo/server.py --self-test
python prototypes/live-leads-demo/server.py
```

The commands work in Windows PowerShell 5.1 and newer. Do not commit keys. Open http://127.0.0.1:8877. Use only if source and model access, their terms and any charges are approved. Each explicit search can make one Tavily basic search and one Groq extraction call (no retries); 12 searches maximum per process. Query and public retrieved text are sent to the respective providers. No browser scraping, persistence, export, messaging, login or automated outreach. Use a permitted query, not confidential information. `GROQ_MODEL` optionally overrides the default model.

Results are source-backed candidates, not independently verified leads. Missing data stays unknown; links and values are checked against retrieved source text, but association and recency still need human review. Maps search links are navigation only, not Google Maps API data. LinkedIn/Instagram links are returned only when present in retrieved source evidence; no direct social platform access. No fake results or fixture fallback. API keys remain server-side; bind loopback only. Not a production source-policy approval.

Provider documentation: https://docs.tavily.com/documentation/api-reference/endpoint/search and https://console.groq.com/docs/structured-outputs.

Offline validation: `python prototypes/live-leads-demo/server.py --self-test`. Live provider, Windows and browser verification must be performed by the owner. Existing application, tickets and redesign are untouched.
