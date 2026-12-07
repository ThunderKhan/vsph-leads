# LEADS-004 — Bounded model/tool experiment

- Milestone: M0
- Status: DONE (integrated standalone spike; coordinator acceptance under the ticket-specific governance exception recorded in [tracker](README.md#leads-004-one-time-closure-exception))
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: @ThunderKhan
- Reviewer: No distinct human review submitted; coordinator acceptance is recorded separately under the one-time closure exception.
- Approval: Coordinator's explicit request to implement LEADS-004 and subsequent authorization to streamline the claim process, 2026-12-07; recorded through this governance/claim change.
- Blocked by: None
- Branch: `leads/LEADS-004-bounded-research-spike` (reserved feature branch on ThunderKhan/vsph-leads; exact implementation revision established by Git)
- Feature branch base: `bf66ebdf5f670591d1bccde38282b020365d715c` (synchronized canonical and fork main, including merged PR #3).
- Historical sandbox verification base: `6bc5fd642276b7df0ac0ac80129d85a3abb68d13` (partial checkout; exact commit and ticket blob verified).
- Exclusive writable scope: `spikes/m0/runtime/**` and `docs/tickets/LEADS-004-bounded-research-spike.md` only
- Shared contract: M0 fixture-only interchange v1 in OWNERSHIP.md (read-only during this ticket). A is single writer for the reserved paths.
- Claim evidence: merged governance PR #4 is present in canonical main at `6bc5fd642276b7df0ac0ac80129d85a3abb68d13`. PR #3 is merged at the feature base; all 12 changed paths relative to the historical sandbox base belong to LEADS-032. Both remote mains were verified identical. User reported clean synchronized Windows main and Python 3.12.10; attempts to switch to the then-unpublished branch and execute missing runtime files did not exercise implementation. Cloud agent has no direct Windows access.

## Objective / scope
Build isolated CLI using mock OpenAI/Ollama responses, fake search/fetch/evidence tools and bounded loop. Consume the M0 fixture-only interchange in [ownership](OWNERSHIP.md); implement with your own synthetic fixture, not B's live module. Produce run instructions, structured assessment and test evidence within the reserved directory.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [09_HARNESS](../09_HARNESS.md), [04_TRD](../04_TRD.md), [11_EVALUATION](../11_EVALUATION.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [x] Valid evidence-linked terminal result matching the fixture candidate and existing evidence IDs; unknown or cross-candidate reference rejected.
- [x] Standalone run and tests require no B files or root dependency changes.
- [x] invalid actions and exhausted budget stop.
- [x] interrupted checkpoint resumes without duplicate local evidence.
- [ ] record actual provider preflight only if authorized.
- [x] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths. NOT PERFORMED; waived for this already-integrated revision only by the explicit closure exception, not marked as passed.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff

**Historical sandbox verification (before feature-branch publication); see the later Windows evidence below. Neither is independent review or upstream acceptance.** Base `6bc5fd642276b7df0ac0ac80129d85a3abb68d13`; exact upstream commit reconstructed from GitHub signed payload and signature and hash verified; original ticket blob `619817e0cd78bcfd3d571b4028dc8d5afa7052d5` verified. Partial Git index contains the ticket baseline and new reserved files only, not a complete clone. Local branch label `leads/LEADS-004-bounded-research-spike`. Network clone failed (DNS); actual Windows repository, complete tree and local remotes NOT RUN. At the historical sandbox stage no implementation commit, push, PR, review or merge existed. Feature-branch publication was authorized by the coordinator; the coordinator subsequently requested opening a PR after Windows tests. No implementation merge authorized. AI-assisted implementation; human review pending nomination.

### Implementation

- `spikes/m0/runtime/runtime.py`: fixture validation; provider-specific scripted envelopes; strict single-action authorization; mock search/fetch/lookup; model/tool/no-progress caps; atomic single-writer checkpoint, checksum, replay and evidence validation; structured assessment and explicit stop reasons.
- `spikes/m0/runtime/fixtures/audit.json` and `fixtures/expected_openai.json`: synthetic input and observed output. Mobile overflow is A-06; blocked navigation A-07 remains unknown, passing reachability A-01 is not a finding.
- `spikes/m0/runtime/tests/test_runtime.py`: standalone CLI behavior and negative/recovery tests; `README.md`: invocation, local contracts, integration limits and recovery; `.gitignore`: local state and bytecode exclusion.
- Decisions for this spike only: stdlib/no new dependencies; one immutable provider/script/budget snapshot; fixed scripted mock decisions (no real reasoning benchmark); SHA-256 accidental corruption detection, not authentication; single writer, local JSON atomic replace; unknown commercial intent. Shared fixture contract v1 unchanged. No live/paid calls, qualification, outreach, cross-directory imports or shared file changes.

### Verification (Linux x86_64, Python 3.13.5, Git 2.47.3; working-tree patch)

Commands from `spikes/m0/runtime/` unless noted:

| Check | Actual result |
| --- | --- |
| `python -m unittest discover -s tests -v` (initial single test before runtime) | RED: exit 1, 1 test failed because runtime CLI did not exist. |
| Same command after first CLI implementation | GREEN: exit 0, 1/1 passed. |
| Same command after expanded tests | RED: exit 1, 15 tests, 1 failure (corrupt checkpoint accepted) and 1 error (missing tool results); other 13 passed. |
| Same command after checksum and tool-result fixes and A-06 fixture correction | GREEN: exit 0, 15/15 passed (23.582 s). Includes both mock providers, invalid/uncaptured/cross-candidate evidence, blocked/pass rejection, invalid wire/tool/args, zero model and exhausted tool budget, no-progress, before/after checkpoint interruption and terminal replay, config drift, invalid fixture, injection data, corrupted checkpoint, tool trace. |
| `python runtime.py --fixture fixtures/audit.json --provider openai --checkpoint <temporary-dir>/openai.json` | PASS: exit 0; candidate `synthetic-001`, finding `e-mobile`, blocked `e-blocked`, completed, 4 mock decisions, 3 reserved tools, 0 paid requests. Output captured as `fixtures/expected_openai.json`. |
| Same CLI with `--provider ollama` and separate checkpoint | PASS: exit 0; same evidence references, counts and stop reason. |
| `python -m compileall -q runtime.py tests` | PASS: exit 0. |
| `git diff --check` (partial index, repository root) | PASS on scoped diff; no whitespace errors. |
| `git diff --name-only`; `git apply --check` and `git apply` against pristine partial snapshot | PASS: exactly seven reserved files; patch applied and all resulting file bytes compared equal. Full checkout check still pending. |
| Lint, formatter, static typing | NOT RUN: no configured spike/root tooling; ruff, black, mypy and pyright unavailable; no install authorized. |
| Actual OpenAI/Ollama preflight, live sources, RAM/cost/latency benchmark | NOT RUN; not authorized and not established by mocks. Zero paid requests refers to fixture execution only. |
| Windows runtime, complete Git tree and full repository regression | NOT RUN: no Windows checkout or complete clone. No application manifests at canonical base; standalone suite is the applicable spike suite. |
| Independent human review and upstream integration | PENDING; reviewer not nominated; not requested or approved. |

Actual skill files read: `09-engineering/implement`, `10-testing/tdd`, `09-engineering/verification-before-completion`, `12-code-review/code-review` under `.agents/skills/`; `22-agent-workflows/build-iterated-agentic-loop` inspected but not applied (it builds scheduled coding-agent workflows, out of scope). No skill scripts executed. First CLI and two failing expanded checks demonstrated red/green; remaining expanded tests are regression checks, not separately proven red/green. Author inspected standards and spec; no independent parallel sub-agent review available.

### Cloud publication re-verification (2026-12-07)

- Recovered original patch; SHA-256 `7372c0995ac374a8b71880d98a3a7727e38f2a6da3ef31943bedb06ea7218325` matches historical artifact.
- Reran standalone `python -m unittest discover -s tests -v` on Linux/Python 3.13.5: PASS, 15/15 in 22.630 s. `python -m compileall -q runtime.py tests`: PASS. Both provider CLI smoke tests with fresh temporary checkpoints: PASS, completed, candidate synthetic-001, finding e-mobile, blocked e-blocked, 4 mock decisions, 3 tools, 0 paid requests each.
- Reconstructed the exact original patch on the synchronized feature base through GitHub; all seven original file blob hashes matched tested sandbox files. Only ticket publication metadata differs from original patch. No cross-lane changes authorized.
- Windows: user confirmed clean synchronized main; branch was not published at the time of local commands. Implementation tests NOT RUN on Windows, not an implementation failure. Cloud agent publishes code; user pulls and runs local checks, returns terminal output; cloud agent records evidence and fixes defects. Independent review remains pending.

### Windows verification — 2026-12-07

Coordinator supplied complete PowerShell terminal output from `D:\Projects\vsph-leads`, Python 3.12.10, tracking branch `leads/LEADS-004-bounded-research-spike`, exact implementation commit `6ec0b215c8920fe58043dc33d8f6bace77cb64a7`. Cloud agent inspected the supplied output; no direct Windows execution by the agent. Initial and final working trees clean.

| Command (runtime directory unless noted) | Observed result |
| --- | --- |
| `git fetch origin`, `git switch --track origin/leads/LEADS-004-bounded-research-spike`, `git rev-parse HEAD` (repo root) | PASS: branch fetched, switched, exact implementation commit confirmed. |
| `python --version` | Python 3.12.10. |
| `python -m unittest discover -s tests -v` | PASS: 15 tests, 4.815 s, OK; includes both checkpoint interruption points, invalid evidence, invalid wire/actions, injection, budgets, provider parity, configuration drift and corruption. |
| `python -m compileall -q runtime.py tests` | PASS: no error output; explicit exit code not printed. |
| `python runtime.py --fixture fixtures/audit.json --provider openai --checkpoint .local/openai-test.json` | PASS: completed; candidate synthetic-001, A-06/e-mobile finding, blocked A-07/e-blocked and purchase intent unknown, 4 model calls, 3 tool calls, 0 paid requests. Explicit exit code not printed. |
| `python runtime.py --fixture fixtures/audit.json --provider ollama --checkpoint .local/ollama-test.json` | PASS: same evidence, counts and stop reason, provider ollama; explicit exit code not printed. |
| `python runtime.py --fixture fixtures/audit.json --provider openai --checkpoint .local/recovery-test.json --interrupt-before-commit 3` | PASS: simulated interruption before local commit; exit 75. |
| Same recovery CLI without interruption flag | PASS: exit 0, completed, identical evidence/usage (4 model, 3 tool, 0 paid), no duplicate evidence or logical tool reservation in output. |
| `git status --short --branch`, `git diff --check`, `git log -1 --oneline` (repo root) | PASS: clean tracking branch, no whitespace diagnostic, tested commit unchanged. |

The earlier missing-directory errors were pre-publication checkout errors, not runtime failures. The standalone acceptance checks now have both Linux and Windows evidence. The metadata-only evidence commit does not alter runtime code or fixtures. No broader discovery suite, live provider preflight, lint/type checks or representative hardware benchmark was run in the supplied Windows session. Actual provider preflight is conditional and remains NOT RUN (not authorized). No independent review yet.

### Integration and coordinator closure — 2026-12-07

- Implementation PR [#5](https://github.com/vsph-global/vsph-leads/pull/5) merged into canonical main at `83dfc5d481b8f3ff40d5abc476da34bc212683c0`; PR head `904a188489f5b29f53e4de968fc4a868f3bae4dd`. Fresh GitHub inspection confirmed merged=true and no submitted independent human review.
- Tested implementation `6ec0b215c8920fe58043dc33d8f6bace77cb64a7` differs from PR head only in this ticket documentation; comparison from PR head to merge revision has zero changed files. Prior Linux and Windows results above are historical evidence, not newly rerun.
- Coordinator @ThunderKhan explicitly confirmed personal verification, accepted the implementation and directed closure on 2026-12-07. This is coordinator acceptance, not independent human review.
- Closure is authorized only when the one-time exception in the canonical tracker is integrated with this metadata change. It does not change the independent-review rule for other tickets or establish production security.
- Actual provider preflight, live sources, static typing/lint/formatting, representative hardware benchmarking and broader integration remain NOT RUN. The mocks do not prove real provider compatibility or reasoning quality. Single-writer recovery does not establish concurrent-writer durability.
- Next authorized responsibility: LEADS-033 after its effective shared claim. LEADS-006 waits for acceptance and integration of all four probes (004/032/033/034); separate human M0 go/no-go gates production. No runtime changes in this closure.
