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
Scenario = Literal['fictional', 'public_observation']
Mobile = Literal['not_tested', 'overflow_observed', 'no_overflow_observed']
Enquiry = Literal['not_checked', 'visible', 'not_observed']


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
    scenario: Scenario = 'fictional'
    assessment: Assessment
    matches_expected: bool
    elapsed_ms: int
    total_tokens: int | None


def status() -> DemoStatus:
    return DemoStatus(enabled=os.environ.get('VSPH_GROQ_DEMO_AUTHORIZED') == '1',
                      credential_present=bool(os.environ.get('GROQ_API_KEY')))


def run(confirmed: bool, *, scenario: Scenario = 'fictional',
        mobile: Mobile = 'not_tested', enquiry: Enquiry = 'not_checked') -> DemoResult:
    if confirmed is not True or not status().enabled:
        raise ProviderFailure('execution_denied')
    if scenario not in ('fictional', 'public_observation') or mobile not in (
            'not_tested', 'overflow_observed', 'no_overflow_observed') or enquiry not in (
            'not_checked', 'visible', 'not_observed'):
        raise ProviderFailure('request_rejected')
    if scenario == 'fictional':
        if mobile != 'not_tested' or enquiry != 'not_checked':
            raise ProviderFailure('request_rejected')
        observation = 'Fictional example: a mobile audit found horizontal document overflow at 390px. No buying request or budget is known.'
        expected = ('mobile_overflow', 'responsive_modernization', 'unknown')
    else:
        layout = {
            'not_tested': 'Mobile horizontal overflow was not tested.',
            'overflow_observed': 'The operator observed horizontal document overflow at a 390px viewport.',
            'no_overflow_observed': 'The operator observed no horizontal document overflow at a 390px viewport.'
        }[mobile]
        contact = {
            'not_checked': 'Enquiry links were not checked.',
            'visible': 'An enquiry or contact link was visible.',
            'not_observed': 'An enquiry link was not observed on the inspected page; absence is not established.'
        }[enquiry]
        observation = 'Anonymized public website observations manually supplied by the operator. ' + layout + ' ' + contact + ' Other website checks, buying intent and budget are unknown.'
        expected = {
            'not_tested': ('unknown', 'unknown', 'unknown'),
            'overflow_observed': ('mobile_overflow', 'responsive_modernization', 'unknown'),
            'no_overflow_observed': ('no_issue', 'none', 'unknown')
        }[mobile]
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
                {'role': 'system', 'content': 'Classify only the supplied mobile overflow evidence. If not tested, finding and service must be unknown. If no overflow observed, choose no_issue and none for that check only. If overflow observed, choose mobile_overflow and responsive_modernization. Never infer buying intent.'},
                {'role': 'user', 'content': observation}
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
        return DemoResult(scenario=scenario, assessment=assessment,
                          matches_expected=((assessment.finding, assessment.service, assessment.sales_intent) == expected),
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
