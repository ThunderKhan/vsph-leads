# Ownership and parallel execution

A = proposed coordinator @ThunderKhan; B = colleague (login/access not supplied). Swap only by coordinated claim. One active implementation ticket each; the other developer reviews.

| Writable area | Single writer |
| --- | --- |
| spikes/m0/runtime/ and spikes/m0/website/ | A and B respectively |
| Python shared contracts, storage/migrations, API, CLI, workflow integration, harness/providers, knowledge/qualification | A |
| Discovery adapters, audit/network/browser engines, contact research and corresponding isolated tests | B |
| Frontend root, route/client contracts, manifests/lockfiles, CI and shared config | A |
| Frontend feature folders and their own tests | B |
| STATE, tracker, root docs and integration tests | A/integrator |

007 establishes extension points, typed contracts, API fixtures, dependency manifests and feature registration. 008 may begin with local fixtures in parallel and reconcile to 007 before 010. B asks A to land dependency additions and shared contracts first; never modifies common lockfiles, migrations, route/client registration or A modules concurrently. A consumes B interfaces, never rewrites B-owned engines while B is active. Any exception needs explicitly serialized path handoff. These are proposed boundaries, not existing code; confirm exact paths against the other active branch before claim. Pause incompatible changes; path isolation does not guarantee semantic compatibility.

Initial parallel pair: 004 / 005. After both: 006. After M0 go/no-go: 007 / 008. Later possible pairs (only when dependency evidence exists): 009 / 011; 012 / 013; 015 / 013; 017 / 016; 018 / 021; 020 / 019; 022 / 023; 026 / 025; 028 / 024 or 027; 030 / 029. Work eligible frontier, not rigid calendar phases. A workload may be heavier; rebalance after M0.

Both sync from canonical upstream, claim on shared tracker, reserve exact paths and contract version, use separate branches, review each other's changes. A/integrator alone reconciles tracker and STATE; author updates own ticket. Merge only reviewed exact revision, rerun cross-feature checks, sync again. No force push, automatic merging, unapproved live calls or implementation solely because a draft exists.
