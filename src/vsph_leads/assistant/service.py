"""Optional contextual assistant: scoped explanation, comparison, draft research
through the same preflight; conventional fallback. Read-only; no provider,
no writes, no new provider unless separately configured."""
from typing import Any

from ..assistant.contracts import (AssistantStatus, Citation, DraftSkillInput,
                                   Intent, TurnRequest, TurnResponse)
from ..discovery.service import DiscoveryService
from ..durable_run.service import DurableRunService
from ..http_audit.service import AuditService
from ..provider_settings.service import SettingsService
from ..qualification.service import QualificationService
from ..review_collections.service import ReviewService

MAX_FACTS = 8
MAX_CITATIONS = 6


def _company_label(company) -> str:
    return company.business_name or company.website_url or 'Unknown business'


def _facts_from_company(company) -> tuple[list[str], list[Citation]]:
    facts = []
    if company.business_name:
        facts.append(f"Business name: {company.business_name}.")
    if company.website_url:
        facts.append(f"Website hint: {company.website_url}.")
    facts.append(f"Identity status: {company.identity_status}.")
    facts.append(f"Website status: {company.website_status}.")
    citations = [Citation(kind='company', id=company.id, label=_company_label(company))]
    if company.source_details:
        facts.append(f"Identity resolution: {company.source_details.identity_resolution}.")
        facts.append(f"Website resolution: {company.source_details.website_resolution}.")
        for obs in company.source_details.observations[:3]:
            facts.append(f"Recorded observation from {obs.source_id}: {obs.resolution_note}.")
    return facts, citations


class AssistantService:
    def __init__(self, discovery: DiscoveryService, audit: AuditService,
                 qualification: QualificationService, durable: DurableRunService,
                 contacts, settings: SettingsService, reviews: ReviewService):
        self.discovery = discovery
        self.audit = audit
        self.qualification = qualification
        self.durable = durable
        self.contacts = contacts
        self.settings = settings
        self.reviews = reviews

    def _provider_available(self) -> bool:
        try:
            status = self.settings.status()
            return bool(status.configuration_state == 'configured' and status.model_available)
        except Exception:
            return False

    def _resolve(self, request: TurnRequest):
        company = None
        if request.company_id:
            company = self.discovery.get(request.company_id)
            if company is None or company.id != request.company_id:
                return None, None, 'company_not_found'
        return company, request, None

    def turn(self, request: TurnRequest) -> TurnResponse:
        turn_id = str(__import__('uuid').uuid4())
        company, _, error = self._resolve(request)
        if error == 'company_not_found':
            return TurnResponse(turn_id=turn_id, status='unsupported',
                                facts=[], inference=[], unknowns=['Company not found.'],
                                citations=[], draft=None, generated=False)
        if request.intent == 'lookup' or request.intent == 'explain':
            return self._lookup_explain(turn_id, company, request)
        if request.intent == 'compare':
            return self._compare(turn_id, company, request)
        if request.intent == 'draft':
            return self._draft(turn_id, company, request)
        return TurnResponse(turn_id=turn_id, status='unsupported',
                            facts=[], inference=[], unknowns=['Unsupported intent.'],
                            citations=[], draft=None, generated=False)

    def _lookup_explain(self, turn_id: str, company, request: TurnRequest) -> TurnResponse:
        if company is None:
            return TurnResponse(turn_id=turn_id, status='ambiguous',
                                facts=[], inference=[],
                                unknowns=['No company selected. Specify a company.'],
                                citations=[], draft=None, generated=False)
        facts, citations = _facts_from_company(company)
        inference = []
        unknowns = []
        if company.source_details and company.source_details.identity_resolution == 'unresolved':
            unknowns.append('Identity is unresolved; no verified business claim.')
        if not company.website_url:
            unknowns.append('No website hint is stored; audit eligibility is not established.')
        status = 'ok' if not unknowns else 'ok'
        return TurnResponse(turn_id=turn_id, status=status,
                            facts=facts[:MAX_FACTS], inference=inference,
                            unknowns=unknowns, citations=citations[:MAX_CITATIONS],
                            draft=None, generated=False)

    def _compare(self, turn_id: str, company, request: TurnRequest) -> TurnResponse:
        ids = [cid for cid in request.company_ids if cid] or ([company.id] if company else [])
        if len(ids) < 2:
            return TurnResponse(turn_id=turn_id, status='ambiguous',
                                facts=[], inference=[],
                                unknowns=['Comparison needs two or more company IDs.'],
                                citations=[], draft=None, generated=False)
        facts, citations = [], []
        for cid in ids:
            c = self.discovery.get(cid)
            if c is None:
                unknowns = [f'Company {cid} not found.']
                return TurnResponse(turn_id=turn_id, status='unsupported',
                                    facts=[], inference=[], unknowns=unknowns,
                                    citations=[], draft=None, generated=False)
            f, cit = _facts_from_company(c)
            facts.extend(f[:2])
            citations.extend(cit[:1])
        inference = ['Compared stored identity and website hints; neither implies purchase intent.']
        return TurnResponse(turn_id=turn_id, status='ok',
                            facts=facts[:MAX_FACTS], inference=inference,
                            unknowns=[], citations=citations[:MAX_CITATIONS],
                            draft=None, generated=False)

    def _draft(self, turn_id: str, company, request: TurnRequest) -> TurnResponse:
        if company is None:
            return TurnResponse(turn_id=turn_id, status='ambiguous',
                                facts=[], inference=[],
                                unknowns=['No company selected for draft research.'],
                                citations=[], draft=None, generated=False)
        if not self._provider_available():
            return TurnResponse(turn_id=turn_id, status='provider_unavailable',
                                facts=[f'No provider configured for {company.business_name or company.id}.'],
                                inference=[], unknowns=[
                                    'Draft research requires an explicitly configured provider.',
                                ], citations=[], draft=None, generated=False)
        return TurnResponse(turn_id=turn_id, status='unsupported',
                            facts=[], inference=[],
                            unknowns=['Provider-backed drafting is not authorized in this slice.'],
                            citations=[], draft=None, generated=False)
