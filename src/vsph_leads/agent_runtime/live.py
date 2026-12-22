"""Local-only entry point for the main Discover workspace."""
import ipaddress
from threading import Lock
from urllib.parse import urlsplit

from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from .router import _env, _error

router = APIRouter()
_live_job = Lock()
_PROXIED_HEADERS = (
    'forwarded', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto',
    'x-real-ip', 'cf-connecting-ip',
)
_PUBLIC_FIELDS = ('name', 'location', 'phone', 'email', 'person', 'role', 'size')
_LINK_FIELDS = ('source_url', 'website', 'linkedin', 'instagram')


def local_runtime_allowed(request: Request, env: dict[str, str]) -> bool:
    """Require explicit opt-in and infrastructure attestation; not a sandbox."""
    try:
        local_peer = request.client is not None and ipaddress.ip_address(request.client.host).is_loopback
    except ValueError:
        return False
    return bool(local_peer and not any(name in request.headers for name in _PROXIED_HEADERS)
        and env.get('VSPH_LIVE_DISCOVERY_LOCAL_ENABLED') == '1'
        and env.get('VSPH_LIVE_DISCOVERY_EGRESS_ISOLATED') == '1')


def local_runtime_ready(request: Request, env: dict[str, str]) -> bool:
    return bool(local_runtime_allowed(request, env)
        and env.get('VSPH_GROQ_FREE_PLAN_CONFIRMED') == '1'
        and env.get('GROQ_API_KEY', '').strip())


def _browser_link(value: str | None) -> str | None:
    if not value or any(c.isspace() or c == '\\' for c in value):
        return None
    try:
        parts = urlsplit(value)
        host = (parts.hostname or '').casefold().rstrip('.')
        if parts.scheme not in ('https', 'http') or not host or parts.username or parts.password:
            return None
        if host == 'localhost' or host.endswith(('.localhost', '.local', '.internal')) or '.' not in host:
            return None
        try:
            if not ipaddress.ip_address(host).is_global:
                return None
        except ValueError:
            pass
        return value
    except ValueError:
        return None


def _run_live(query: str, env: dict[str, str]):
    from .contracts import RunLimits
    from .flow import run_discovery
    from .providers import build_provider
    from .search import SearxngSearch

    provider = build_provider('groq', env, mode='native')
    search = SearxngSearch(env.get('SEARXNG_URL', 'http://127.0.0.1:8888'))
    return run_discovery(query, provider, 'groq', provider.model, search,
        limits=RunLimits(max_steps=32, max_tool_calls=40))


def _execute_live(query: str, env: dict[str, str]):
    # Keep this guard in the worker thread so disconnects cannot release the slot early.
    if not _live_job.acquire(blocking=False):
        return _error(429, 'live_search_busy', 'A live search is already running. Try again when it finishes.')
    try:
        result = _run_live(query, env)
        if result.status != 'completed':
            reason = 'provider_rate_limited' if 'HTTP 429' in (result.reason or '') else 'live_search_failed'
            return {'status': 'failed', 'reason': reason, 'leads': []}
        leads = []
        for lead in result.leads:
            links = {name: _browser_link(getattr(lead, name)) for name in _LINK_FIELDS}
            if links['source_url']:
                leads.append({**{name: getattr(lead, name) for name in _PUBLIC_FIELDS}, **links})
        return {'status': 'completed', 'reason': None, 'leads': leads}
    except Exception:
        return _error(502, 'live_search_failed', 'Live discovery could not complete. Try again later.')
    finally:
        _live_job.release()


@router.get('/api/discovery/live')
def live_capability(request: Request):
    return {'enabled': local_runtime_ready(request, _env())}


@router.post('/api/discovery/live')
async def live_search(request: Request):
    env = _env()
    if not local_runtime_ready(request, env):
        return _error(503, 'live_search_disabled', 'Live discovery is not configured for this local workspace.')
    try:
        body = await request.json()
    except ValueError:
        body = None
    if not isinstance(body, dict) or set(body) != {'query'}:
        return _error(422, 'invalid_input', 'Enter a public business search between 3 and 240 characters.')
    query = body['query']
    if not isinstance(query, str) or not 3 <= len(query.strip()) <= 240:
        return _error(422, 'invalid_input', 'Enter a public business search between 3 and 240 characters.')
    return await run_in_threadpool(_execute_live, query.strip(), env)
