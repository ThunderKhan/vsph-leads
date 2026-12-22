"""Knowledge workspace operator journey: propose, approve and supersede a version.

Real built frontend against a local API and an isolated database; no network.
Covers the defects found in the redesign audit: the render loop, the
per-kind editor producing contract-valid content, and the approve control.
"""
import os
import socket
import threading
import time

import pytest
import uvicorn
from playwright.sync_api import expect, sync_playwright

from vsph_leads.app import create_app
from vsph_leads.db import ROOT, initialize

pytestmark = pytest.mark.skipif(not (ROOT / 'frontend/dist/index.html').exists(), reason='Build frontend first')


def serve(db, started):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        listener.bind(('127.0.0.1', 0))
        listener.listen(128)
        port = listener.getsockname()[1]
        started.append(port)
        server = uvicorn.Server(uvicorn.Config(create_app(db, port=port), host='127.0.0.1', port=port,
            log_level='warning', proxy_headers=False, timeout_graceful_shutdown=3))
        thread = threading.Thread(target=server.run, kwargs={'sockets': [listener]}, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{port}'
        finally:
            server.should_exit = True
            thread.join(10)


@pytest.fixture
def app(tmp_path):
    outputs = []
    db = tmp_path / 'knowledge-ui.sqlite3'
    initialize(db)
    context = serve(db, outputs)
    base = next(context)
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        try:
            import httpx
            if httpx.get(base + '/api/session', timeout=.2, trust_env=False).status_code == 200:
                break
        except Exception:
            time.sleep(.05)
    yield base, db
    context.close()


def edit_rows(page, values):
    """Fill the structured editor row by row (identifier, then label)."""
    fields = page.locator('.kn-editor .kn-field input')
    for index, value in enumerate(values):
        fields.nth(index).fill(value)


def test_knowledge_propose_approve_and_supersede(app):
    base, _db = app
    writes, errors, external = [], [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
        try:
            page = browser.new_page(viewport={'width': 1440, 'height': 900})
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
            page.on('request', lambda request: external.append(request.url) if not request.url.startswith(base + '/') else None)
            page.on('request', lambda request: writes.append((request.method, request.url))
                    if request.method not in ('GET', 'HEAD', 'OPTIONS') else None)
            page.goto(base + '/?view=knowledge')
            expect(page.get_by_role('heading', name='Knowledge', exact=True)).to_be_visible()
            expect(page.get_by_role('heading', name='Service catalog', exact=True)).to_be_visible()
            # The audit defect: an empty approve control offering an undefined version.
            expect(page.get_by_text('Approve undefined')).to_have_count(0)

            page.get_by_role('button', name='Propose version', exact=True).click()
            expect(page.get_by_label('New proposal')).to_be_visible()
            edit_rows(page, ['website-modernization', 'Website modernization'])
            page.get_by_role('button', name='Add service', exact=True).click()
            edit_rows(page, ['website-modernization', 'Website modernization', 'seo-retainer', 'SEO retainer'])
            page.get_by_role('button', name='Propose version', exact=True).last.click()
            expect(page.get_by_text('Pending version v1')).to_be_visible()
            expect(page.get_by_role('button', name='Review and approve')).to_be_visible()

            page.get_by_role('button', name='Review and approve').click()
            expect(page.get_by_label('Approval note (optional)')).to_be_visible()
            page.get_by_role('button', name='Approve v1').click()
            expect(page.locator('.kn-document .kn-badge')).to_have_text('Approved v1')
            expect(page.locator('.kn-history-table tbody tr')).to_have_count(1)

            # A second approved version supersedes the first and keeps history immutable.
            page.get_by_role('button', name='Propose version', exact=True).click()
            page.get_by_role('button', name='Add service', exact=True).click()
            edit_rows(page, ['website-modernization', 'Website modernization', 'seo-retainer', 'SEO retainer', 'ux-audit', 'UX audit'])
            page.get_by_role('button', name='Propose version', exact=True).last.click()
            expect(page.get_by_text('Pending version v2')).to_be_visible()
            page.get_by_role('button', name='Review and approve').click()
            page.get_by_role('button', name='Approve v2').click()
            expect(page.locator('.kn-document .kn-badge')).to_have_text('Approved v2')
            statuses = page.locator('.kn-history-table tbody tr td:nth-child(2)').all_inner_texts()
            assert statuses == ['approved', 'superseded'], statuses

            # Qualification weights validate in the UI before the API rejects them.
            page.get_by_role('button', name='Qualification rules', exact=True).click()
            page.get_by_role('button', name='Propose version', exact=True).click()
            page.get_by_label('Rubric version').fill('q1-2026')
            weights = page.locator('.kn-weight-rows input')
            for index, value in enumerate(['40', '25', '15', '10', '0']):
                weights.nth(index).fill(value)
            expect(page.locator('.kn-total')).to_have_text('Total weight 90 / 100')
            expect(page.get_by_role('button', name='Propose version', exact=True).last).to_be_disabled()
            weights.nth(4).fill('10')
            expect(page.locator('.kn-total')).to_have_text('Total weight 100 / 100')
            page.get_by_role('button', name='Propose version', exact=True).last.click()
            expect(page.get_by_text('Pending version v1')).to_be_visible()

            page.set_viewport_size({'width': 375, 'height': 812})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            assert not errors, errors
            assert not external, external
        finally:
            browser.close()
    routes = sorted({url.split(base)[-1].split('?')[0] for method, url in writes})
    assert routes == ['/api/knowledge/qualification_rules', '/api/knowledge/service_catalog',
                      '/api/knowledge/service_catalog/1/approve', '/api/knowledge/service_catalog/2/approve'], routes
