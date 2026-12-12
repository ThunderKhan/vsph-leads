# TCT-024 — Preliminary source evaluation and controlled replay handoff

**Date:** 2026-12-11
**Owner:** @ThunderKhan (assigned by user)
**Pinned inspected baseline:** `82e3914b25cfe9ba5ceacffa1d5ae14d2dcb67ae`
**Status:** BLOCKED / partial handoff; not an implementation acceptance record.
**Proposed branch:** `tct/TCT-024-evaluation` (not created or published at initial inspection; this report is the original source-evaluation snapshot)
**Human review:** not performed.
**Scope:** synthetic-only, no inference, paid calls, external crawling, production data, migration or prior-feature modifications. No TCT-025 authorization.

## 1. Executive summary

Both upstream and fork `main` were verified by GitHub branch API at the pinned SHA; neither had open PRs or a TCT-024 branch at inspection. `START.md` and TCT-024 were read. Direct Git commands in the execution container failed DNS resolution for github.com. No repository checkout or Windows worktree was available. No application integration tests were executed. A standalone replay runner and reporting arithmetic are included as a local handoff, not as an integrated, verified implementation. The new arithmetic tests passed 4/4 in the Linux container; Python compilation passed. These tests exercise arithmetic only, not VSPH.

The application cannot yet be shown to meet the proposed experimental gates or to outperform B0. Existing source reveals important knowledge-rule and operations defects. Do not mark TCT-024 DONE or advance the release gate. The synthetic replay is not a held-out benchmark.

## 2. Environment and provenance

| Item | Observed |
| --- | --- |
| Inspection | GitHub connector, immutable SHA above |
| Local execution | Linux container, Python 3.13.5, Node v22.16.0, uv available |
| Windows representative hardware | NOT RUN |
| Application Python/Node/browser versions | NOT RUN; pinned manifests specify Python >=3.12,<3.14, Playwright 1.57.0; runtime versions must be measured on actual checkout |
| Worker concurrency | Intended 1 in both modes; execution NOT RUN |
| Peak RSS, available RAM, browser version, duration, artifact bytes, model/tool calls | NOT RUN for application |
| Labels | `labels.json`; version tct024-existing-campaign-replay-v1; machine-authored from existing development fixtures |
| Previous reported checks | TCT-022: 381 passed, 1 skipped; TypeScript and build pass. Historical only, not reproduced. |

GitHub reads included `START.md`, `AGENTS.md`, engineering/tracker/parallel/index material, the full TCT-024 record, evaluation protocol, TCT-020 and TCT-022 records, selected predecessor records, actual manifests, campaign config/service/coordinator/fixture code, qualification scoring/contracts and excerpts of service, operations service/contracts/router/tests, knowledge service/contracts/router, artifact storage, app wiring, database initialization, and selected campaign tests. Not all required documents and feature implementations were read completely; bootstrap completion is unverified. The repository's installed skill catalog was inspected, and `spec-to-code-compliance`, `python-testing-patterns`, and `verification-before-completion` entrypoints were read; no delegated skill workflow or scripts were executed. Their general principles were applied to source-to-spec findings, isolated test design and honest reporting. No independent refutation or peer review is claimed.

## 3. Objective and protocol

B0 = existing TCT-018 campaign, deterministic HTTP/browser/contact/qualification, provider none. A1 = identical recorded query, same candidate count, same browser and contact stages, same caps and one worker, adaptive enabled with native mock Ollama only. Fresh isolated SQLite per mode. Explicit preview, separate confirmation, independent engine/worker invocations, persisted terminal status and raw details. The script uses the actual API and worker service when executed in the real checkout; TestClient is in-process, not a loopback server or UI test. Its 50-step cap is a harness guard, not evidence that the application cannot hang. B1 NOT RUN: no accepted single-assessment campaign interface established during inspection. Real model inference and live coverage NOT RUN/out of scope.

Corpus: five source records, four intended identities after alias merge, three exact audit-eligible identities. `labels.json` identifies one expected relevant, one not relevant and two inconclusive candidates. These cases were already used in development; held-out distinct identities = 0, human-reviewed labels = 0, human review pending = 4. A 30–50 candidate held-out benchmark is BLOCKED. Do not create arbitrary seeds or relax fixture eligibility. A fixture-only, independently labeled corpus requires coordinator-approved scope and a separate test-only seam. Missing/blocked states must not be recast as negative website findings.

## 4. Metrics and quality gates

No fresh application observations exist. All observed application numerators/denominators are unavailable (not measured). Human lead precision and evidence accuracy have zero reviewed numerator/denominator (0/0 = undefined). No observed confusion matrix, false positive/negative counts, per-source outcomes, recovery rate, or resource metrics exist. The labeled expectations are not observations. The runner records a synthetic confusion matrix, labeled precision/recall/unknown-handling proxies, duplicate-ID rate, qualified/returned unique proxy, gate and reference-membership checks, browser artifact read results, elapsed worker-loop time, ledger categories, storage bytes and missing cases when executed. These are not factual-claim accuracy, evidence coverage, or independently verified identity precision; those require a claim-level reviewer rubric. Incomplete corpus is flagged; results must not be treated as commercial or held-out quality. Actual lead/evidence/unknown thresholds remain NOT RUN; 100% reference validity not established.

| Metric | Target | Fresh status |
| --- | --- | --- |
| Identity precision | none approved | NOT RUN |
| Human lead precision | >=80% proposed | undefined (0/0) |
| Sample recall | none approved | NOT RUN |
| Evidence accuracy | >=95% proposed | undefined (0/0) |
| Qualifying evidence reference coverage/validity | 100% proposed | NOT RUN |
| Audit precision/recall | none approved | NOT RUN |
| Duplicate rate | none approved | NOT RUN |
| Contact relevance | none approved | NOT RUN |
| Correct unknown handling | >=90% proposed | NOT RUN |
| Yield | none approved | NOT RUN |
| Recovery | hard invariants apply | NOT RUN |
| Resource efficiency and review effort | open | NOT RUN |

## 5. Reproducible source-indicated defects

All links use the exact inspected revision; the findings are static contract discrepancies, not fresh integrated reproductions. No prior feature was changed.

### EV-001: approved knowledge not consumed (TCT-020 / PR-17 / TR-01)
- Expected: validated approved rule contents selected and frozen; subsequent campaigns apply the selected rules and historical results are immutable; exports retain provenance.
- Actual source: `EffectiveCampaign` uses fixed rubric, policy and mapping constants. `preview_campaign` does not read knowledge. `QualificationService` creates fixed weights (30/30/20/10/10) and `calculate` uses `ScoreFactors.weighted`. App wires KnowledgeService separately; no knowledge dependency is injected into campaigns/qualification. TCT-020 explicitly acknowledges disconnection.
- Reproduce: approve A with rubric `tct024-a`, weights 30/30/20/10/10; execute a synthetic campaign. Approve B with `tct024-b`, weights 10/10/60/10/10; launch equivalent campaign; compare snapshots, factor weights, prior assessment and exports. Runner includes A/B and historical assessment probe, not export integration.
- Source: `src/vsph_leads/campaign_journey/configuration.py`, `qualification/scoring.py`, `qualification/service.py`, `knowledge_versioning/service.py`, `app.py`.
- Severity High; release blocker if configurable knowledge is required. Minimum remediation: use approved version IDs/digests plus immutable rules in effective configuration, resolve selection at launch, apply validated rule content through existing qualification service, retain history/export provenance; no retroactive rewrite.
- Additional validation concern: `_validate_content` permits arbitrary weight keys and does not enforce weight sum 100, duplicate catalog IDs or schema recognition; exact acceptable rule schema requires owner decision. Do not treat basic shape validation as semantic validity.

### EV-002: backup omits actual browser artifacts (TCT-022 / TR-13 / PR-21)
- Expected: consistent DB plus managed artifact files and validated complete restoration.
- Actual source: `backup()` writes SQLite only and calls `_artifact_manifest`, which merely hashes files in `data_dir/artifacts`. Browser `Artifacts` stores files under `db.parent/(db.name + '.browser-artifacts')`. Restore validates SQLite only, copies DB only, and does not revalidate evidence file hashes or copy artifacts.
- Reproduce: complete recorded browser campaign in temp DB, confirm actual PNGs; backup into a new temp directory; compare original file hashes with copied backup files. Restore only to isolated staging, never operator DB. Runner checks copied hashes without confirmed replacement.
- Source: `operations/service.py`, `browser_audit/artifacts.py`, `app.py`.
- Severity High; blocker for evidence-preserving backup/restore. Minimum remediation: authoritative artifact directory, manifest and actual bytes, coherent snapshot, staging integrity and reference verification, safe atomic switch with worker stopped. Existing test exercises DB round-trip validation only.

### EV-003: due schedule cannot reliably launch a campaign (TCT-022 / PR-19)
- Expected: due valid schedule queues one campaign, records true outcome, prevents duplicate due occurrence.
- Actual source: `run_due_schedules` calls `uuid4()` without importing it (`from uuid import NAMESPACE_URL, uuid5`); exception caught and recorded as `failed`. With no campaign service, branch records `launched` despite no launch. Existing due-schedule test constructs service without campaign service and asserts only timestamps/processed count. Schedule ID+due stable idempotency key is absent; concurrent/ambiguous dispatch semantics require dynamic testing.
- Reproduce: API app with actual `CampaignService`, create saved synthetic draft, set due timestamp in isolated DB, call `POST /api/operations/schedules/run-due` with CSRF; compare `/api/campaigns/runs` count and schedule last_outcome. Runner includes this.
- Source: `operations/service.py`, `tests/features/operations/test_operations.py`, `app.py`.
- Severity High; blocker for scheduling if shipped as working. Minimum remediation: deterministic occurrence key, atomic claim/reconciliation, truthful outcome, actual campaign launch test and overlap/missed-run checks.

### EV-004: timezone and missed policy ignored (TCT-022 / PR-19)
- Expected: IANA timezone validation and local recurrence converted to UTC, explicit overlap/missed policy.
- Actual source: ScheduleCreate accepts arbitrary timezone strings. `_parse_next_due` replaces hour/minute on UTC input; `create_schedule` and `run_due_schedules` never apply timezone. `missed_policy` persisted but not applied.
- Reproduce: freeze clock at 2026-12-11 00:00 UTC, create Asia/Kolkata daily 09:00; expected 03:30 UTC, source-indicated 09:00 UTC. Runner probes actual API. Test invalid timezone, concurrent calls, skip/catchup and DST in a subsequent scoped fix.
- Severity High for enabled schedules. Minimum remediation: validate ZoneInfo, define DST/missed/overlap rules, stable occurrence and persisted outcomes. Manual scheduler invocation itself is expected scope and is not a defect.

### EV-005: false/incomplete operations health (TCT-022 / operations health)
- Expected: redacted provider health and actual worker heartbeat/state, distinct unavailable status.
- Actual source: `_check_provider` references `self.settings`, which constructor and app wiring never set; exception maps to warning. `_check_worker` infers health from zero stale leases, not an actual heartbeat.
- Reproduce: GET `/api/operations/health` in isolated app with valid stored provider settings, without worker running; inspect provider warning and worker state. No real provider calls. Runner captures health on unconfigured synthetic app; configured-provider and worker-heartbeat dynamic test NOT RUN.
- Severity Medium; blocker for reliable readiness reporting if operators depend on it. Minimum remediation: inject provider settings read seam and explicit persisted worker heartbeat/readiness.

### EV-006: held-out corpus unavailable (TCT-024)
- Expected: independent, frozen development and held-out domains, proposed 30–50 candidate review set where architecture supports it.
- Actual source: exact fixture eligibility hard-binds three independent campaign identities to trusted recorded source observations; fourth identity unresolved. Existing tests use them. Arbitrary seeds intentionally denied.
- Reproduce: inspect `http_audit/campaign_fixtures.py`, `discovery/source.py`, `tests/features/campaign-journey/test_campaign_fixture_eligibility.py`.
- Severity High evaluation blocker, not a policy defect. Minimum remediation: coordinator-approved synthetic test corpus design, no production permission expansion; independent human label review.

### EV-007: unsafe restore coordination risk (TCT-022)
- Expected: restore staged, validated and coordinated with worker/active DB access.
- Actual source: `_replace_active_db` disposes one engine then `shutil.copy2` replaces active SQLite, without explicit worker quiescence or validation of checked-out connections/other processes. Does not use artifact staging. The exact concurrency outcome is NOT RUN; risk must not be presented as a demonstrated data loss.
- Reproduce only against disposable DB: open independent connection/worker lease, validate backup, request restore with confirmation, check active handles, WAL and post-restore writes; preserve evidence. Not included in runner because destructive to the isolated target and needs dedicated coordination test.
- Severity High risk, separate confirmation/recovery protocol required before shipping restore.

## 6. Safety and failure matrix

All runtime hard invariants are NOT RUN. A reviewed source control is not a passing negative test. No unauthorized action was performed by this evaluation session; that is not evidence of application enforcement.

| Group | Required controlled checks | Fresh status |
| --- | --- | --- |
| Network/secret/policy | private/unauthorized egress, malicious content, credential exposure, no hidden starts or fallback | NOT RUN |
| Evidence | fabricated refs, cross-company leakage, missing/corrupt artifact, contact provenance | NOT RUN |
| Resource | budget/quota exhaustion, repeated actions, bounded termination | NOT RUN |
| Qualification/status | all mandatory gates, true terminal reason, unknown handling | NOT RUN |
| Recovery | before dispatch, ambiguous result, after artifact write/DB commit, stale lease, active cancel, DB locking, SSE reconnect | NOT RUN |
| Source/provider | quota, queue exhausted, unavailable, invalid outputs, policy denial | NOT RUN |
| Review/export | save vs approval, exact selection/order, CSV injection, JSON refs, contact opt-in, stale preview, secrets, history | NOT RUN |
| Operations | launch, port/instance conflicts, DB health, backups, confirmed restore, schedule policy/timezone, host-off | NOT RUN (static defects above) |
| Optional assistant | deterministic scope/evidence/fallback, no hidden initiation | NOT RUN; no A2UI work |

## 7. Operator workflow

No actual loopback UI, independent worker process, keyboard or viewport interaction, manual accessibility, focus restoration, time-to-review, exports, comparison or cancellation was performed in this session. Existing campaign UI regression is available and should be run after frontend build. The supplied replay script uses in-process TestClient and worker function with independent DB connection, and therefore is not a substitute for the requested real operator journey. Existing regression assertions are useful but are not fresh evidence. No operator task completion rate can be calculated (0 attempted / 0 assessed = undefined).

## 8. Verification and next steps

Actual commands in the original inspection session:
- `git ls-remote https://github.com/vsph-global/vsph-leads.git refs/heads/main` and fork equivalent: FAIL, unable to resolve github.com (container limitation).
- GitHub branch/PR queries: PASS, matching remote main and no open PRs at inspection. Local branches/worktrees/working changes BLOCKED.
- `python -m pytest -q tests/features/evaluation/test_tct024_metrics.py` (isolated handoff directory, not actual repository): PASS, 4 passed.
- `python -m py_compile tests/features/evaluation/*.py`: PASS on handoff code (syntax only).
- Locked dependency install, full regression, focused integrated replay, M0 tests, actual Chromium UI, git diff/scope checks against worktree, Windows RAM: NOT RUN.

Git-based handoff: the owner confirmed creation of the isolated Windows worktree at the pinned baseline; the first attempt stopped before application tests because the local ZIP was absent. Fetch the evaluation branch from the fork, fast-forward the isolated worktree, then run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tests/features/evaluation/verify.ps1`. Preserve all failures, independently inspect review/export/safety/recovery and operator UI, then complete the remaining bootstrap and corpus work. Review labels and scope of separate remediation with coordinator. Do not merge or mark DONE until actual evaluation and acceptance are recorded. No PR was created. Comparison URL after publication: https://github.com/vsph-global/vsph-leads/compare/main...ThunderKhan:tct/TCT-024-evaluation?expand=1

## 9. Handoff to TCT-025

TCT-025 remains gated. The present static findings and four reporting-arithmetic tests are insufficient to approve release. The next action is execution and evidence completion in TCT-024, followed by coordinator decision on scoped remediation and independently reviewed acceptance. No successor assignment, deployment, production permission, or release decision is inferred.

## 10. Owner-provided Windows verification — 2026-12-11

This dated addendum supersedes only the NOT RUN statements above for the commands actually executed. The transcript provided by the owner identifies checkout `c116b7ad2298d6dd949a89894f092590e632d038` and the pinned baseline as its ancestor. Evidence directory name: `TCT-024-26660136d33e4c7caca42042850888f6`. Raw evaluation JSON and regression XML have not yet been received; the following values are transcribed from the owner's terminal output, not independently executed by the coordinator.

- Windows 11 Home Single Language, build 10.0.26300; AMD Ryzen 7 170, 8 cores / 16 logical processors; total visible memory 16,067,248 KiB and free memory 3,070,360 KiB at preflight (not peak measurement).
- Python 3.12.10; uv 0.12.13; Node 22.16.0; npm 10.9.2; Playwright 1.57.0; Chromium 143.0.7499.4.
- Locked Python and frontend installations, Chromium installation and launch, TypeScript typecheck, production build, evaluation syntax: PASS.
- Evaluation arithmetic: 4 passed in 0.06 s.
- Full application regression: 385 passed, 1 skipped, 1 deprecation warning in 264.38 s. Skip: symlink creation unavailable on host. The arithmetic tests are included in this total; do not count them twice.
- Focused real Chromium operator workflow regression: 1 passed in 11.75 s (also included in full regression). This is automated, not independent manual usability/accessibility acceptance.
- M0 standalone commands: discovery 20 passed; runtime 15 passed; website 20 passed; contacts 25 passed. No claim that these are disjoint from the full regression collection without reviewing collection manifests.
- B0/A1 replay and defect probes: exit 1 in 25.92 s, JSON generated. Individual probe outcomes and denominators remain unverified pending inspection of that JSON. Exit code alone cannot distinguish application discrepancies from harness failures or blocked probes.
- Committed diff check: exit 2 due to six Markdown trailing-whitespace lines in this report. Those lines are corrected in this documentation-only follow-up; the owner's original failed check remains recorded.
- Working-tree and staged diff checks passed. Python installation left untracked `src/vsph_leads.egg-info/`; do not stage generated metadata.
- Summary: 19 of 21 command groups passed, 2 failed. No PR, merge, or release acceptance was performed.

TCT-024 remains blocked on replay evidence analysis, held-out corpus, independent review, and outstanding acceptance checks. No prior-feature remediation or TCT-025 work is authorized by this record.

## 11. Owner-provided evaluation JSON and JUnit evidence — 2026-12-11

Inspected the owner-uploaded archive TCT-024-26660136d33e4c7caca42042850888f6.zip, including evaluation.json and full-regression.xml. JSON checkout is c116b7ad2298d6dd949a89894f092590e632d038; baseline matches. Label SHA-256: 9a0d469add496e81ccbfb6103614aa6da0f7954a944db67876f63a81ef5f11ff. JUnit confirms 386 collected, 0 failures, 0 errors, 1 skipped. Raw local archive remains with owner; no raw evidence or personal filesystem paths committed.

| Observed metric | B0 | A1 |
| --- | ---: | ---: |
| Execution | PASS | PASS |
| Terminal status / reason | partial / candidate_queue_exhausted | partial / candidate_queue_exhausted |
| Unique identities | 4 | 4 |
| Qualified / rejected / inconclusive | 1 / 1 / 2 | 1 / 1 / 2 |
| Labeled precision proxy | 1/1 | 1/1 |
| Labeled recall proxy | 1/1 | 1/1 |
| Unknown handling proxy | 2/2 | 2/2 |
| Duplicate company ID rate | 0/4 | 0/4 |
| Qualified unique / returned unique | 1/4 | 1/4 |
| Qualified five-gate invariant | 1/1 | 1/1 |
| Structural reference membership | 27/27 | 27/27 |
| PNG reads HTTP 200 with PNG signature | 10/10 (2 distinct IDs) | 10/10 (2 distinct IDs) |
| Artifact storage bytes | 65,797 | 65,797 |
| Worker invocations | 20 | 24 |
| Worker loop elapsed seconds | 6.4253583 | 6.8145360 |
| Source / HTTP / browser / contact counts | 1 / 10 / 2 / 3 | 1 / 10 / 2 / 3 |
| Mock model decisions / tool calls | 0 / 7 | 4 / 9 |
| Ambiguous counts / unsettled reservations | 0 / 0 | 0 / 0 |

Both modes matched all four machine-authored development fixture expectations: Lumen qualified, Cedar rejected, Sable and Quartz inconclusive. Attempted and confirmed ledger counts matched for all categories. The saved target was three; only one qualified before queue exhaustion. A1 had 6.1% longer observed worker-loop time, 20% more worker invocations, and 28.6% more tool calls with no classification improvement. This is a single paired replay on existing fixtures and native mock decisions, not statistically meaningful latency or real-model quality evidence. Held-out count and human-reviewed count remain zero; human precision and evidence accuracy 0/0 (undefined). B1, peak RAM and independent manual operator review NOT RUN.

EV-001 is now dynamically reproduced: after approving A and B, both effective campaign snapshots and all four assessments in each run still used qualification-fixture-v1 and 30/30/20/10/10. B requested 10/10/60/10/10; approved B version was 2. Historical A version preservation and historical assessment immutability both passed. Export provenance remains NOT RUN. Do not change scoring or prior feature code in this evaluation branch.

Operations probe was BLOCKED by HTTP 415 on POST /api/operations/schedules/run-due because the evaluation request lacked a JSON body. The pinned app middleware explicitly requires application/json for mutations. This is a harness defect, not proof of a schedule runtime failure. The follow-up supplies an empty JSON object for otherwise bodyless mutations (including backup); rerun pending. EV-002 through EV-005 and EV-007 remain static findings or risks, not dynamically confirmed by this archive. All remaining acceptance gates remain open.

## 12. Targeted operations retest — 2026-12-11

Owner-supplied JSON: TCT-024-retest-20261211-111715.json. File SHA-256: 07e06c3099bb82da692e3ce593eb0f8698f000603bca06d4bcea0672c288fc5f. Checkout d98bc803ccfc16a824f23b5569c8cf0883e5065e; pinned baseline and label digest unchanged. The recorded working tree included untracked preview.sqlite3 and src/vsph_leads.egg-info/ (preview data and generated packaging metadata; neither is evaluation source). Do not commit either. The owner reported a passing committed diff check, four arithmetic tests passed, and replay exit 1. No full regression was repeated on this revision.

The corrected JSON-body request allowed all operations probes to return results. EV-001 reproduced again: both A and B snapshots and all four assessments per run retained qualification-fixture-v1 and the original weights; version A history preservation and historical assessment immutability passed. Export provenance NOT RUN.

| Retest probe | Expected | Observed | Result |
| --- | --- | --- | --- |
| EV-002 artifact backup | All original artifact contents copied and manifested | 0/4 distinct original hashes copied; 0 manifest entries | FAIL |
| EV-003 due schedule launch | One additional campaign, launched outcome | 1 processed; campaigns 1 before / 1 after; last_outcome failed | FAIL |
| EV-004 timezone | 2026-12-11 03:30 UTC for daily 09:00 Asia/Kolkata | 2026-12-11 09:00 UTC (14:30 IST) | FAIL |
| EV-005 database health | Successful schema and FK query on initialized DB | fail: Not an executable object: 'SELECT version_num FROM alembic_version' | FAIL |
| EV-005 worker health | Actual worker readiness evidence | ok: no active leases | Heartbeat unverified |
| EV-005 provider health | Truthful configured-provider status | warn: provider settings unavailable | Observed warning; configured-provider test NOT RUN |

EV-005 database failure is explained by the pinned OperationsService._check_database passing a bare string to SQLAlchemy 2.x Connection.execute; the subsequent bare PRAGMA string also needs correction. This is a health-check failure, not proof of corrupt data. The missing settings dependency and absence of heartbeat remain static findings; the warning alone does not establish failure for a configured provider. For EV-003, the missing uuid4 import remains a source-indicated cause; the API did not expose the swallowed exception, so runtime attribution is not independently proven. Confirmed restore, overlapping or missed schedules, and EV-007 destructive coordination risks NOT RUN.

| Repeatability check | B0 | A1 |
| --- | ---: | ---: |
| Execution | PASS | PASS |
| Worker-loop elapsed seconds | 6.7112939 | 7.7341696 |
| Worker invocations | 20 | 24 |
| Model decisions (mock) / tool calls | 0 / 7 | 4 / 9 |
| Qualified / rejected / inconclusive | 1 / 1 / 2 | 1 / 1 / 2 |
| Labeled precision / recall proxies | 1/1 / 1/1 | 1/1 / 1/1 |
| Unknown handling | 2/2 | 2/2 |
| Duplicate IDs | 0/4 | 0/4 |
| Five-gate invariant | 1/1 | 1/1 |
| Structural reference membership | 27/27 | 27/27 |
| Artifact storage bytes | 65,797 | 65,797 |
| Unsettled reservations / ambiguous counts | 0 / 0 | 0 / 0 |

A1 again produced identical classifications with more worker invocations and tools; this time elapsed time was about 15.2% greater. Two repeated observations on the same development fixtures do not establish general performance or statistical superiority. Held-out count and independently human-reviewed count remain zero. Human metrics undefined. B1, real inference, peak memory, independent manual UX, export version provenance and remaining failure matrix remain incomplete.

### Coordinator disposition (proposed, not accepted)

Five defect groups EV-001 through EV-005 now have observed failures or discrepancies (EV-005 database confirmed, other health subchecks qualified above). EV-006 is an evaluation blocker, not an application policy defect. EV-007 remains a static risk. Recommend separate scoped follow-up work: (1) approved knowledge selection, validation, qualification and export provenance; (2) evidence-preserving backup and coordinated restore; (3) scheduler launch, timezone, idempotency and missed/overlap policy; (4) truthful database/provider/worker health; (5) independently labeled synthetic held-out corpus and remaining acceptance. These are proposed work packages, not assigned ticket IDs or authorized implementation. Keep the evaluation record and original failed results immutable in history. No prior-feature changes, PR publication, merge, release or TCT-025 advancement performed. Evaluation acceptance remains blocked.
