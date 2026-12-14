"""Compact, validated projections for the local Overview."""
from datetime import date, timedelta
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, Field, model_validator

from ..durable_run.contracts import RunStatus, TERMINAL_RUNS
from ..review_collections.contracts import ReviewDisposition

Count = Annotated[int, Field(ge=0)]
AuditStatus = Literal['completed', 'partial', 'blocked', 'error']
Action = Literal['resolve_website', 'resolve_identity', 'review_missing_website',
                 'inspect_evidence_gap', 'review_audit']


class RunCounts(BaseModel):
    queued: Count = 0
    running: Count = 0
    recoverable: Count = 0
    cancelling: Count = 0
    completed: Count = 0
    partial: Count = 0
    cancelled: Count = 0
    failed: Count = 0

    @property
    def active(self) -> int:
        return self.queued + self.running + self.recoverable + self.cancelling

    @property
    def terminal(self) -> int:
        return sum(getattr(self, state) for state in TERMINAL_RUNS)


class StageCounts(BaseModel):
    completed: Count = 0
    partial: Count = 0
    blocked: Count = 0
    error: Count = 0

    @property
    def attempts(self) -> int:
        return self.completed + self.partial + self.blocked + self.error


class WorkspaceMetrics(BaseModel):
    businesses: Count
    companies_with_audit_attempts: Count
    companies_with_audit_evidence: Count
    companies_without_audit_evidence: Count
    http: StageCounts
    browser: StageCounts
    runs: RunCounts

    @model_validator(mode='after')
    def reconcile(self):
        if not self.companies_with_audit_evidence <= self.companies_with_audit_attempts <= self.businesses:
            raise ValueError('Invalid distinct company counts')
        if self.companies_with_audit_evidence + self.companies_without_audit_evidence != self.businesses:
            raise ValueError('Invalid evidence coverage counts')
        if self.companies_with_audit_attempts > self.http.attempts + self.browser.attempts:
            raise ValueError('Invalid audit attempt counts')
        if self.browser.blocked:
            raise ValueError('Unsupported browser outcome')
        return self


class AuditSummary(BaseModel):
    id: str
    status: AuditStatus
    completed_at: AwareDatetime


class CompanySummary(BaseModel):
    id: str
    business_name: str | None
    website_url: str | None
    website_resolution: Literal['candidate_unverified', 'not_discovered', 'ambiguous']
    identity_resolution: Literal['unresolved', 'source_linked', 'ambiguous']
    source_observations: Count
    last_activity_at: AwareDatetime | None
    has_captured_audit_evidence: bool
    latest_http: AuditSummary | None
    latest_browser: AuditSummary | None
    next_action: Action | None


RunHandler = Literal['synthetic_http_audit_v1', 'synthetic_contact_research_v1',
                     'synthetic_adaptive_research_v1', 'synthetic_browser_audit_v1']


class RunSummary(BaseModel):
    id: str
    company_id: str
    business_name: str | None
    status: RunStatus
    handler: RunHandler
    stop_reason: str | None
    updated_at: AwareDatetime
    last_event: str | None
    last_sequence: Count

    @model_validator(mode='after')
    def event_reference(self):
        if (self.last_event is None) != (self.last_sequence == 0):
            raise ValueError('Invalid latest run event')
        return self


class OpportunitySummary(BaseModel):
    id: str
    company_id: str
    business_name: str | None
    outcome: Literal['qualified', 'inconclusive', 'rejected']
    review_disposition: ReviewDisposition | None
    has_captured_audit_evidence: bool | None = None
    lower: float = Field(ge=0, le=100)
    upper: float = Field(ge=0, le=100)

    @model_validator(mode='after')
    def interval(self):
        if self.lower > self.upper:
            raise ValueError('Invalid score interval')
        return self


class QualificationSummary(BaseModel):
    total: Count
    pending_review: Count
    ranked: list[OpportunitySummary] = Field(max_length=8)
    read_at: AwareDatetime

    @model_validator(mode='after')
    def reconcile(self):
        if self.pending_review > self.total or len(self.ranked) > self.total:
            raise ValueError('Invalid qualification totals')
        return self


class DailyActivity(BaseModel):
    day: date
    businesses_observed: Count
    audit_attempts: Count


class ReviewBreakdown(BaseModel):
    pending: Count
    approved: Count
    rejected: Count
    deferred: Count


class OverviewAnalytics(BaseModel):
    daily_activity: list[DailyActivity] = Field(min_length=30, max_length=30)
    review: ReviewBreakdown

    @model_validator(mode='after')
    def consecutive_days(self):
        if any(right.day - left.day != timedelta(days=1)
               for left, right in zip(self.daily_activity, self.daily_activity[1:])):
            raise ValueError('Activity days must be consecutive')
        return self


class OverviewRead(BaseModel):
    scope: Literal['all_stored_workspace'] = 'all_stored_workspace'
    as_of: AwareDatetime
    details_read_at: AwareDatetime
    metrics: WorkspaceMetrics
    qualification: QualificationSummary
    analytics: OverviewAnalytics | None = None
    recent_companies: list[CompanySummary] = Field(max_length=12)
    active_runs: list[RunSummary] = Field(max_length=12)
    recent_terminal_runs: list[RunSummary] = Field(max_length=12)

    @model_validator(mode='after')
    def reconcile(self):
        if self.analytics is not None:
            review = self.analytics.review
            if (review.pending != self.qualification.pending_review or
                    review.pending + review.approved + review.rejected + review.deferred != self.qualification.total):
                raise ValueError('Invalid review breakdown')
            days = self.analytics.daily_activity
            if days[-1].day != self.as_of.date():
                raise ValueError('Invalid activity snapshot date')
            if any(day.businesses_observed > self.metrics.businesses for day in days):
                raise ValueError('Invalid daily company count')
            if sum(day.audit_attempts for day in days) > self.metrics.http.attempts + self.metrics.browser.attempts:
                raise ValueError('Invalid daily audit count')
        if len(self.recent_companies) > self.metrics.businesses:
            raise ValueError('Too many recent companies')
        if len(self.active_runs) > self.metrics.runs.active or len(self.recent_terminal_runs) > self.metrics.runs.terminal:
            raise ValueError('Too many recent runs')
        if any(r.status in TERMINAL_RUNS for r in self.active_runs):
            raise ValueError('Terminal run in active list')
        if any(r.status not in TERMINAL_RUNS for r in self.recent_terminal_runs):
            raise ValueError('Active run in terminal list')
        return self
