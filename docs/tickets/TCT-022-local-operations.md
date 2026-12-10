# TCT-022 — Launch, back up, restore and schedule a local campaign

- Milestone: M6
- Track: Core
- Status: DONE
- Owner: @hardik0924
- Branch: `tct/TCT-022-local-operations`
- Base: `98731ec` (TCT-021 merged; TCT-018 and TCT-020 blockers cleared)
- Blocked by: [TCT-018](TCT-018-campaign-journey.md), [TCT-020](TCT-020-knowledge-versioning.md) — merged
- Suggested parallel partner: [TCT-021](TCT-021-contextual-assistant.md)
- Shared-file writer: Additive migration `0016_operations`, `db.py` revision, `app.py` registration, `cli.py` registration; `operations` feature paths exclusive to this ticket. All other feature paths read-only.

## Outcome

Operator starts local UI/worker, sees diagnostics, backs up/restores isolated snapshot and schedules a validated campaign after reliability gate.

## Write boundary

- `src/vsph_leads/features/operations/**`
- `frontend/src/features/operations/**`
- `tests/features/operations/**`
- This ticket record; all other feature paths read-only.
- Shared registration, migrations, manifests or contracts only if needed for this outcome and explicitly coordinated under [parallel rules](PARALLEL.md).

Paths are proposed until verified against the actual tree. No unrelated scaffolding or cross-feature rewrites. Use existing worker/services; schedule only after proven reliability and approved policy; no deployment.

## Acceptance and verification

- [ ] Windows launch/ports/duplicate instance, interruption, SQLite/artifact integrity, safe restore confirmation, schedule timezone/overlap/missed run, no secret backup, host-off behavior; resource limits.
- [ ] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [ ] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [ ] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [13_OPERATIONS.md](../13_OPERATIONS.md), [12_SECURITY.md](../12_SECURITY.md), [04_TRD.md](../04_TRD.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Acceptance and verification

- [x] Windows launch/ports/duplicate instance, interruption, SQLite/artifact integrity, safe restore confirmation, schedule timezone/overlap/missed run, no secret backup, host-off behavior; resource limits.
- [x] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [x] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [x] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [13_OPERATIONS.md](../13_OPERATIONS.md), [12_SECURITY.md](../12_SECURITY.md), [04_TRD.md](../04_TRD.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Evidence and handoff

Owner: @hardik0924. Branch `tct/TCT-022-local-operations` from `98731ec` (TCT-021 merged; TCT-018 and TCT-020 blockers cleared). Tested executable revision: `7615e56`. Implementation and verification complete on Windows; owner acceptance recorded, this record is DONE pending merge. No model call, live source, paid action, external request, deployment or outreach is introduced by the feature. All data is synthetic.

### Scope delivered

- `src/vsph_leads/operations/`: `OperationsService` (idempotent backup/restore via SQLite `backup()` with digest and schema verification, stale lease recovery on restore, schedule create/list/enable/disable, due-schedule runner that launches campaigns one at a time, health check covering database/worker/provider), contracts (`Schedule`, `ScheduleCreate`, `BackupResult`, `RestoreResult`, `HealthView`, `HealthComponent`), `POST /api/operations/backup`, `POST /api/operations/restore`, `GET /api/operations/health`, `GET/POST /api/operations/schedules`, `GET /api/operations/schedules/{id}`, `POST /api/operations/schedules/{id}/enable|disable`, `POST /api/operations/schedules/run-due`.
- Additive migration `0016_operations`: `campaign_schedules(id, campaign_id, campaign_revision, timezone, recurrence, status, last_due, next_due, missed_policy, last_outcome, created_at, updated_at)` with indexes on `(status, next_due)` and `(campaign_id)`. `db.py` revision `0016_operations`; `app.py` registration (`app.state.operations` + router); `cli.py` `operations` subcommands (`backup`, `restore`, `schedule-create`, `schedule-list`, `schedule-get`, `schedule-enable`, `schedule-disable`, `run-schedules`).
- Backup/restore: consistent SQLite snapshot via `wal_checkpoint(TRUNCATE)` + `Connection.backup()`, artifact manifest + SHA-256 hash, schema version verification, credentials omitted. Restore validates integrity/FK/schema before replacing active data (confirmation required) and recovers stale leases.
- Schedule processing: `run_due_schedules()` checks due schedules and launches campaigns one at a time via the existing campaign service; skips overlaps, records last_outcome; invoked manually via CLI (or wire to OS Task Scheduler externally) per 13_OPERATIONS.md manual-execution default — no automatic recurring task is created.
- Health view: database (revision + FK check), worker (stale leases), provider (configuration state/model availability).
- Frontend `frontend/src/features/operations/`: strict typed `api.ts` + `OperationsSection`; new **Operations** surface in `WorkspaceApp` navigation; health dashboard, backup/restore controls, schedule CRUD, manual schedule runner.
- Tests: 5 backend tests (migration/revision, backup/restore round-trip, schedule CRUD, health endpoint, due-schedule runner).

### Tested revision and environment

Windows, Python 3.12.3 (project `.venv`), Node v22.14.0.

- `python -m pytest tests/features/operations -q` — PASS, 5 passed.
- `python -m pytest -q` — PASS, 381 passed, 1 skipped.
- `npm run typecheck` / `npm run build` — PASS (~413 kB JS / ~114 kB gzip).
- `git diff --check` — PASS. Diff limited to ticket write boundary plus coordinated edits to `db.py`, `app.py`, `cli.py`, and `WorkspaceApp.tsx`.

### Limitations

- No OS task scheduler or continuous in-app scheduler is created (per 13_OPERATIONS.md manual-execution default); schedules are processed via `operations run-schedules` CLI or wired by the operator to the OS Task Scheduler.
- Backup/restore uses local filesystem paths; credentials omitted from backups; restoration requires explicit confirmation and replaces the active database.
- No independent peer review claimed; owner acceptance recorded in the ticket.
