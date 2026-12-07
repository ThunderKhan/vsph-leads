"""LEADS-004: offline, single-candidate, fixture-only model/tool experiment."""
from __future__ import annotations

import argparse
from dataclasses import dataclass
from datetime import datetime, timedelta
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile
from typing import Any
from urllib.parse import urlsplit

MAX_BYTES = 256 * 1024
MAX_ITEMS = 100
MAX_ACTIONS = 100
STATUSES = frozenset({'pass', 'finding', 'unknown', 'blocked', 'error', 'not_applicable', 'not_run'})
UNKNOWN = STATUSES - {'pass', 'finding', 'not_applicable'}
TOOLS = frozenset({'search_public', 'fetch_public_page', 'lookup_evidence'})


class Invalid(ValueError):
    """Invalid input, model proposal or checkpoint."""


def require(ok: bool, reason: str) -> None:
    if not ok:
        raise Invalid(reason)


def object_of(value: Any, keys: set[str] | None = None) -> dict[str, Any]:
    require(isinstance(value, dict), 'expected object')
    if keys is not None:
        require(set(value) == keys, 'unexpected or missing fields')
    return value


def string(value: Any) -> str:
    require(isinstance(value, str) and 0 < len(value) <= 4096 and bool(value.strip()), 'invalid string')
    return value


def identifiers(value: Any) -> list[str]:
    require(isinstance(value, list) and len(value) <= MAX_ITEMS, 'invalid identifier list')
    result = [string(v) for v in value]
    require(len(result) == len(set(result)), 'duplicate identifier')
    return result


def canonical(value: Any) -> bytes:
    return json.dumps(value, sort_keys=True, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode('utf-8')


def decode_json(data: bytes | str) -> Any:
    def pairs(items: list[tuple[str, Any]]) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for key, value in items:
            require(key not in result, 'duplicate JSON key')
            result[key] = value
        return result

    def reject_constant(value: str) -> Any:
        raise Invalid('nonfinite JSON value')

    return json.loads(data, object_pairs_hook=pairs, parse_constant=reject_constant)


def read_json(path: Path) -> Any:
    with path.open('rb') as stream:
        data = stream.read(MAX_BYTES + 1)
    require(len(data) <= MAX_BYTES, 'JSON input exceeds size cap')
    return decode_json(data)


def url(value: Any) -> str:
    raw = string(value)
    parts = urlsplit(raw)
    require(parts.scheme in {'http', 'https'} and bool(parts.hostname) and parts.username is None
            and parts.password is None, 'invalid fixture URL')
    return raw


@dataclass(frozen=True)
class Fixture:
    candidate_id: str
    website_url: str
    observations: dict[str, dict[str, Any]]

    @classmethod
    def load(cls, raw: Any) -> Fixture:
        data = object_of(raw)
        require(type(data.get('schema_version')) is int and data['schema_version'] == 1, 'unsupported fixture version')
        candidate = string(data.get('candidate_id'))
        website = url(data.get('website_url'))
        items = data.get('observations')
        require(isinstance(items, list) and len(items) <= MAX_ITEMS, 'invalid observation list')
        observations: dict[str, dict[str, Any]] = {}
        for raw_observation in items:
            observation = object_of(raw_observation)
            eid = string(observation.get('evidence_id'))
            require(eid not in observations, 'duplicate fixture evidence ID')
            require(observation.get('candidate_id', candidate) == candidate, 'cross-candidate observation')
            string(observation.get('check_id'))
            require(isinstance(observation.get('status'), str) and observation['status'] in STATUSES, 'invalid audit status')
            url(observation.get('source_url'))
            timestamp = datetime.fromisoformat(string(observation.get('captured_at')))
            require(timestamp.utcoffset() == timedelta(0), 'capture time must be UTC')
            require('excerpt' in observation or 'measured_value' in observation, 'missing evidence value')
            if 'excerpt' in observation:
                require(isinstance(observation['excerpt'], str), 'invalid excerpt')
            require('limitations' in observation and isinstance(observation['limitations'], (str, list)), 'missing limitations')
            observations[eid] = observation
        return cls(candidate, website, observations)


@dataclass(frozen=True)
class Config:
    provider: str
    max_model_calls: int
    max_tool_calls: int
    max_no_progress: int

    def __post_init__(self) -> None:
        require(self.provider in {'openai', 'ollama'}, 'unknown mock provider')
        for value in (self.max_model_calls, self.max_tool_calls, self.max_no_progress):
            require(type(value) is int and 0 <= value <= MAX_ACTIONS, 'budget out of bounds')
        require(self.max_no_progress > 0, 'no-progress limit must be positive')


def mock_response(provider: str, proposal: dict[str, Any]) -> dict[str, Any]:
    """Generate two deliberately different mock wire envelopes, never network calls."""
    if 'tool' in proposal:
        arguments = {k: v for k, v in proposal.items() if k != 'tool'}
        if provider == 'openai':
            return {'output': [{'type': 'function_call', 'name': proposal['tool'], 'arguments': json.dumps(arguments)}]}
        return {'message': {'tool_calls': [{'function': {'name': proposal['tool'], 'arguments': arguments}}]}}
    content = json.dumps(proposal)
    if provider == 'openai':
        return {'output': [{'type': 'message', 'content': [{'type': 'output_text', 'text': content}]}]}
    return {'message': {'content': content}}


def normalize(provider: str, response: Any) -> dict[str, Any]:
    """Decode only the supported single-action mock subset, fail closed otherwise."""
    response = object_of(response)
    if provider == 'openai':
        output = response.get('output')
        require(isinstance(output, list) and len(output) == 1, 'expected exactly one model decision')
        item = object_of(output[0])
        if item.get('type') == 'function_call':
            args = object_of(decode_json(string(item.get('arguments'))))
            require('tool' not in args, 'tool name override')
            return {'tool': string(item.get('name')), **args}
        require(item.get('type') == 'message', 'unsupported model decision')
        content = item.get('content')
        require(isinstance(content, list) and len(content) == 1, 'expected one final message')
        part = object_of(content[0])
        require(part.get('type') == 'output_text', 'unsupported final message')
        return object_of(decode_json(string(part.get('text'))))
    message = object_of(response.get('message'))
    if 'tool_calls' in message:
        calls = message['tool_calls']
        require(isinstance(calls, list) and len(calls) == 1 and not message.get('content'), 'expected one tool call')
        function = object_of(object_of(calls[0]).get('function'))
        args = object_of(function.get('arguments'))
        require('tool' not in args, 'tool name override')
        return {'tool': string(function.get('name')), **args}
    return object_of(decode_json(string(message.get('content'))))


def default_script(fixture: Fixture, provider: str) -> list[dict[str, Any]]:
    candidate = fixture.candidate_id
    proposals = [
        {'tool': 'search_public', 'candidate_id': candidate},
        {'tool': 'fetch_public_page', 'candidate_id': candidate, 'url': fixture.website_url},
        {'tool': 'lookup_evidence', 'candidate_id': candidate, 'evidence_ids': list(fixture.observations)},
        {'candidate_id': candidate, 'evidence_ids': [eid for eid, obs in fixture.observations.items() if obs['status'] == 'finding']},
    ]
    return [mock_response(provider, p) for p in proposals]


def atomic_save(path: Path, state: dict[str, Any]) -> None:
    data = canonical(state)
    require(len(data) <= MAX_BYTES, 'checkpoint exceeds size cap')
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.checkpoint-', delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


class Runtime:
    def __init__(self, fixture: Fixture, config: Config, script: list[Any], checkpoint: Path):
        self.fixture, self.config, self.script, self.checkpoint = fixture, config, script, checkpoint
        require(len(script) <= MAX_ACTIONS, 'script exceeds action cap')
        identity = {'schema_version': 1, 'fixture': {'candidate_id': fixture.candidate_id,
                    'website_url': fixture.website_url, 'observations': fixture.observations},
                    'provider': config.provider, 'limits': [config.max_model_calls, config.max_tool_calls,
                    config.max_no_progress], 'script': script}
        fingerprint = hashlib.sha256(canonical(identity)).hexdigest()
        if checkpoint.exists():
            self.state = object_of(read_json(checkpoint))
            require(self.state.get('fingerprint') == fingerprint, 'checkpoint belongs to a different run')
            checksum = self.state.pop('state_sha256', None)
            require(checksum == hashlib.sha256(canonical(self.state)).hexdigest(), 'checkpoint checksum mismatch')
        else:
            self.state = {'fingerprint': fingerprint, 'model_calls': 0, 'tool_calls': 0,
                          'no_progress': 0, 'seen': [], 'captured': [], 'tool_results': [],
                          'pending': None, 'result': None}
            self.save()

    def save(self) -> None:
        atomic_save(self.checkpoint, {**self.state, 'state_sha256': hashlib.sha256(canonical(self.state)).hexdigest()})

    def validate_tool(self, action: dict[str, Any]) -> None:
        name = string(action.get('tool'))
        require(name in TOOLS, 'tool not allowed')
        keys = {'tool', 'candidate_id'}
        if name == 'fetch_public_page':
            keys.add('url')
            require(action.get('url') == self.fixture.website_url, 'URL outside fixture scope')
        if name == 'lookup_evidence':
            keys.add('evidence_ids')
            require(all(eid in self.fixture.observations for eid in identifiers(action.get('evidence_ids'))), 'unknown evidence ID')
        object_of(action, keys)
        require(action.get('candidate_id') == self.fixture.candidate_id, 'candidate outside fixture scope')

    def execute_fake_tool(self, action: dict[str, Any]) -> dict[str, Any]:
        """Search and fetch reveal fixture location; lookup captures scoped evidence IDs."""
        self.validate_tool(action)
        result = {'tool': action['tool'], 'status': 'ok', 'candidate_id': self.fixture.candidate_id}
        if action['tool'] == 'search_public':
            return {**result, 'website_url': self.fixture.website_url}
        if action['tool'] == 'fetch_public_page':
            return {**result, 'source_url': self.fixture.website_url,
                    'available_evidence_ids': list(self.fixture.observations)}
        return {**result, 'evidence_ids': identifiers(action['evidence_ids'])}

    def finish(self, reason: str, selected: list[str] | None = None) -> dict[str, Any]:
        chosen = selected or []
        findings = [{'check_id': self.fixture.observations[eid]['check_id'], 'evidence_ids': [eid]} for eid in chosen]
        unknowns = [{'check_id': self.fixture.observations[eid]['check_id'],
                     'status': self.fixture.observations[eid]['status'], 'evidence_id': eid}
                    for eid in self.state['captured'] if self.fixture.observations[eid]['status'] in UNKNOWN]
        for eid, obs in self.fixture.observations.items():
            if eid not in self.state['captured']:
                unknowns.append({'check_id': obs['check_id'], 'status': 'not_run', 'evidence_id': None})
        unknowns.append({'check_id': 'purchase_intent', 'status': 'unknown', 'evidence_id': None})
        result = {'schema_version': 1, 'candidate_id': self.fixture.candidate_id, 'provider': self.config.provider,
                  'provider_mode': 'mock', 'status': 'completed' if reason == 'completed' else 'partial',
                  'stop_reason': reason, 'findings': findings,
                  'evidence_ids': list(dict.fromkeys(chosen + [u['evidence_id'] for u in unknowns if u['evidence_id'] is not None])),
                  'unknowns': unknowns, 'tool_results': self.state['tool_results'], 'usage': {'model_calls': self.state['model_calls'],
                  'tool_calls': self.state['tool_calls'], 'paid_requests': 0}}
        self.state['result'] = result
        self.state['pending'] = None
        self.save()
        return result

    def run(self, interrupt_after_tool: int | None = None, interrupt_before_commit: int | None = None) -> dict[str, Any]:
        state = self.state
        while True:
            if state['result'] is not None:
                return state['result']
            if state['pending'] is not None:
                action = state['pending']
                tool_result = self.execute_fake_tool(action)
                evidence = tool_result.get('evidence_ids', [])
                if interrupt_before_commit == state['tool_calls']:
                    raise InterruptedError('simulated interruption before local commit')
                key = hashlib.sha256(canonical(action)).hexdigest()
                new = [eid for eid in evidence if eid not in state['captured']]
                progressed = bool(new) or (key not in state['seen'] and action['tool'] != 'lookup_evidence')
                state['captured'].extend(new)
                state['tool_results'].append(tool_result)
                if key not in state['seen']:
                    state['seen'].append(key)
                state['no_progress'] = 0 if progressed else state['no_progress'] + 1
                state['pending'] = None
                self.save()
                if interrupt_after_tool == state['tool_calls']:
                    raise InterruptedError('simulated interruption after local commit')
                if state['no_progress'] >= self.config.max_no_progress:
                    return self.finish('no_progress')
                continue
            if state['no_progress'] >= self.config.max_no_progress:
                return self.finish('no_progress')
            if state['model_calls'] >= self.config.max_model_calls:
                return self.finish('model_budget_exhausted')
            if state['model_calls'] >= len(self.script):
                return self.finish('provider_script_exhausted')
            index = state['model_calls']
            state['model_calls'] += 1
            try:
                action = normalize(self.config.provider, self.script[index])
                if 'tool' not in action:
                    object_of(action, {'candidate_id', 'evidence_ids'})
                    require(action['candidate_id'] == self.fixture.candidate_id, 'cross-candidate assessment')
                    selected = identifiers(action['evidence_ids'])
                    require(all(eid in state['captured'] and self.fixture.observations[eid]['status'] == 'finding'
                                for eid in selected), 'unsupported finding evidence')
                    return self.finish('completed', selected)
                self.validate_tool(action)
            except (Invalid, ValueError, TypeError, KeyError):
                return self.finish('invalid_action')
            if state['tool_calls'] >= self.config.max_tool_calls:
                return self.finish('tool_budget_exhausted')
            state['tool_calls'] += 1
            state['pending'] = action  # durable intent before fake dispatch
            self.save()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fixture', required=True, type=Path)
    parser.add_argument('--provider', required=True, choices=['openai', 'ollama'])
    parser.add_argument('--checkpoint', required=True, type=Path)
    parser.add_argument('--script', type=Path, help='optional JSON list of mock provider wire responses')
    parser.add_argument('--max-model-calls', type=int, default=8)
    parser.add_argument('--max-tool-calls', type=int, default=12)
    parser.add_argument('--max-no-progress', type=int, default=2)
    parser.add_argument('--interrupt-after-tool', type=int, help='test-only interruption after durable commit')
    parser.add_argument('--interrupt-before-commit', type=int, help='test-only interruption after fake tool, before commit')
    args = parser.parse_args()
    try:
        require(args.checkpoint.resolve() not in {p.resolve() for p in (args.fixture, args.script) if p is not None}, 'checkpoint cannot overwrite input')
        fixture = Fixture.load(read_json(args.fixture))
        config = Config(args.provider, args.max_model_calls, args.max_tool_calls, args.max_no_progress)
        script = read_json(args.script) if args.script else default_script(fixture, config.provider)
        require(isinstance(script, list), 'script must be a list')
        runtime = Runtime(fixture, config, script, args.checkpoint)
        result = runtime.run(args.interrupt_after_tool, args.interrupt_before_commit)
        print(json.dumps(result, indent=2))
        return 0 if result['stop_reason'] == 'completed' else 1
    except InterruptedError as error:
        print(str(error), file=sys.stderr)
        return 75
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f'input/checkpoint error: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    raise SystemExit(main())
