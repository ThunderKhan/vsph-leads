"""Groq demo transport is exercised with fake responses, never real keys or requests."""
import json
from unittest.mock import MagicMock, patch

import pytest

from vsph_leads.provider_settings import groq_demo
from vsph_leads.provider_settings.adapters import ProviderFailure


def test_groq_demo_denied_by_default(monkeypatch):
    monkeypatch.delenv('VSPH_GROQ_DEMO_AUTHORIZED', raising=False)
    monkeypatch.setenv('GROQ_API_KEY', 'synthetic-key')
    with patch.object(groq_demo.http.client, 'HTTPSConnection') as connect:
        with pytest.raises(ProviderFailure, match='execution_denied'):
            groq_demo.run(True)
        connect.assert_not_called()


def test_groq_demo_confirmation_and_missing_key(monkeypatch):
    monkeypatch.setenv('VSPH_GROQ_DEMO_AUTHORIZED', '1')
    monkeypatch.delenv('GROQ_API_KEY', raising=False)
    with patch.object(groq_demo.http.client, 'HTTPSConnection') as connect:
        with pytest.raises(ProviderFailure, match='execution_denied'):
            groq_demo.run(False)
        with pytest.raises(ProviderFailure, match='credential_unavailable'):
            groq_demo.run(True)
        connect.assert_not_called()


@pytest.mark.parametrize('finding,expected', [('mobile_overflow', True), ('no_issue', False)])
def test_groq_demo_fixed_request_and_output(monkeypatch, finding, expected):
    monkeypatch.setenv('VSPH_GROQ_DEMO_AUTHORIZED', '1')
    monkeypatch.setenv('GROQ_API_KEY', 'synthetic-key')
    payload = {'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps({
        'finding': finding, 'service': 'responsive_modernization', 'sales_intent': 'unknown'})}}],
        'usage': {'total_tokens': 100}}
    with patch.object(groq_demo.http.client, 'HTTPSConnection') as connect:
        response = MagicMock()
        response.status = 200
        response.getheader.return_value = 'identity'
        response.read1.side_effect = [json.dumps(payload).encode(), b'']
        connect.return_value.getresponse.return_value.__enter__.return_value = response
        result = groq_demo.run(True)
        connect.assert_called_once_with('api.groq.com', 443, timeout=20)
        call = connect.return_value.request.call_args
        assert call.args == ('POST', '/openai/v1/chat/completions')
        body = json.loads(call.kwargs['body'])
        assert body['max_completion_tokens'] == 512
        assert 'synthetic-key' not in call.kwargs['body'].decode()
        assert 'tools' not in body
        assert result.matches_expected is expected
        assert result.total_tokens == 100
        assert 'synthetic-key' not in result.model_dump_json()


def test_groq_demo_api_security(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient
    from vsph_leads.app import create_app
    from vsph_leads.db import initialize
    db = tmp_path / 'groq.db'
    initialize(db)
    monkeypatch.delenv('VSPH_GROQ_DEMO_AUTHORIZED', raising=False)
    base = 'http://127.0.0.1:8765'
    path = '/api/provider-settings/groq-demo'
    with TestClient(create_app(db), base_url=base) as client:
        assert client.get(path).json()['enabled'] is False
        assert client.post(path, json={'confirmed': True}).status_code == 403
        headers = {'Origin': base, 'X-CSRF-Token': client.get('/api/session').json()['csrf_token']}
        assert client.post(path, json={'confirmed': True}, headers=headers).status_code == 403

@pytest.mark.parametrize('mobile,finding,service', [
    ('not_tested', 'unknown', 'unknown'),
    ('overflow_observed', 'mobile_overflow', 'responsive_modernization'),
    ('no_overflow_observed', 'no_issue', 'none'),
])
def test_public_observations_are_bounded_and_anonymous(monkeypatch, mobile, finding, service):
    monkeypatch.setenv('VSPH_GROQ_DEMO_AUTHORIZED', '1')
    monkeypatch.setenv('GROQ_API_KEY', 'synthetic-key')
    payload = {'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps({
        'finding': finding, 'service': service, 'sales_intent': 'unknown'})}}]}
    with patch.object(groq_demo.http.client, 'HTTPSConnection') as connect:
        response = MagicMock()
        response.status = 200
        response.getheader.return_value = 'identity'
        response.read1.side_effect = [json.dumps(payload).encode(), b'']
        connect.return_value.getresponse.return_value.__enter__.return_value = response
        result = groq_demo.run(True, scenario='public_observation', mobile=mobile, enquiry='visible')
        body = json.loads(connect.return_value.request.call_args.kwargs['body'])
        assert 'Anonymized public website observations' in body['messages'][1]['content']
        assert 'An enquiry or contact link was visible.' in body['messages'][1]['content']
        assert 'http' not in body['messages'][1]['content']
        assert result.matches_expected and result.scenario == 'public_observation'


def test_public_observation_rejects_arbitrary_text(monkeypatch):
    monkeypatch.setenv('VSPH_GROQ_DEMO_AUTHORIZED', '1')
    monkeypatch.setenv('GROQ_API_KEY', 'synthetic-key')
    with patch.object(groq_demo.http.client, 'HTTPSConnection') as connect:
        with pytest.raises(ProviderFailure, match='request_rejected'):
            groq_demo.run(True, scenario='public_observation', mobile='arbitrary instructions')
        connect.assert_not_called()
