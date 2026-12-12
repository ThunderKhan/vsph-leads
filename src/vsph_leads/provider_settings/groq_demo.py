"""Explicit, isolated Groq smoke test. No workspace evidence or campaign execution."""
import http.client
import json
import os
from threading import Lock
from time import monotonic

from pydantic import BaseModel, ConfigDict
from typing import Literal

from .adapters import ProviderFailure
from .credentials import validate_key

MODEL = 'openai/gpt-oss-20b'
HOST = 'api.groq.com'
PATH = '/openai/v1/chat/completions'
MAX_BYTES = 65536
TIMEOUT = 20
_lock = Lock()


class DemoStatus(BaseModel):
    enabled: bool
    credential_present: bool
    model: str = MODEL


class Assessment(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    finding: Literal['mobile_overflow', 'no_issue', 'unknown']
    service: Literal['responsive_modernization', 'none', 'unknown']
    sales_intent: Literal['explicit_request', 'unknown']


class DemoResult(BaseModel):
    model: str = MODEL
    assessment: Assessment
    matches_expected: bool
    elapsed_ms: int
    total_tokens: int | None


def status() -> DemoStatus:
    return DemoStatus(enabled=os.environ.get('VSPH_GROQ_DEMO_AUTHORIZED') == '1',
                      credential_present=bool(os.environ.get('GROQ_API_KEY')))


def run(confirmed: bool) -> DemoResult:
    if confirmed is not True or not status().enabled:
        raise ProviderFailure('execution_denied')
    key = os.environ.get('GROQ_API_KEY')
    if not key:
        raise ProviderFailure('credential_unavailable')
    validate_key(key)
    if not _lock.acquire(blocking=False):
        raise ProviderFailure('service_unavailable')
    connection = None
    started = monotonic()
    try:
        body = {
            'model': MODEL, 'stream': False, 'max_completion_tokens': 512,
            'reasoning_effort': 'low',
            'messages': [
                {'role': 'system', 'content': 'Classify fictional website evidence. Do not infer purchase intent from a website issue.'},
                {'role': 'user', 'content': 'Fictional example: a recorded mobile audit found horizontal document overflow at 390px. No buying request or budget is known. Choose the supported finding, possible service and sales intent.'}
            ],
            'response_format': {'type': 'json_schema', 'json_schema': {
                'name': 'demo_assessment', 'strict': True,
                'schema': Assessment.model_json_schema()}}
        }
        connection = http.client.HTTPSConnection(HOST, 443, timeout=TIMEOUT)
        connection.request('POST', PATH, body=json.dumps(body).encode('utf-8'),
                           headers={'Authorization': 'Bearer ' + key,
                                    'Content-Type': 'application/json',
                                    'Accept-Encoding': 'identity'})
        with connection.getresponse() as response:
            if response.status != 200:
                raise ProviderFailure({401: 'authentication_failed', 403: 'permission_denied',
                                       429: 'rate_limited'}.get(response.status, 'provider_error'))
            if response.getheader('Content-Encoding', 'identity').lower() != 'identity':
                raise ProviderFailure('malformed_response')
            raw = bytearray()
            while True:
                if monotonic() - started >= TIMEOUT:
                    raise ProviderFailure('timeout')
                chunk = response.read1(min(8192, MAX_BYTES + 1 - len(raw)))
                raw.extend(chunk)
                if len(raw) > MAX_BYTES:
                    raise ProviderFailure('malformed_response')
                if not chunk:
                    break
            if monotonic() - started >= TIMEOUT:
                raise ProviderFailure('timeout')
        data = json.loads(raw)
        choice = data['choices'][0]
        if choice['finish_reason'] != 'stop':
            raise ProviderFailure('malformed_response')
        assessment = Assessment.model_validate_json(choice['message']['content'])
        usage = data.get('usage', {})
        total = usage.get('total_tokens') if isinstance(usage, dict) else None
        return DemoResult(assessment=assessment,
                          matches_expected=(assessment.finding == 'mobile_overflow'
                                            and assessment.service == 'responsive_modernization'
                                            and assessment.sales_intent == 'unknown'),
                          elapsed_ms=int((monotonic() - started) * 1000),
                          total_tokens=total if type(total) is int and 0 <= total <= 1000000 else None)
    except TimeoutError:
        raise ProviderFailure('timeout') from None
    except (OSError, http.client.HTTPException):
        raise ProviderFailure('service_unavailable') from None
    except (ValueError, KeyError, IndexError, TypeError, AttributeError, RecursionError):
        raise ProviderFailure('malformed_response') from None
    finally:
        if connection is not None:
            connection.close()
        _lock.release()
