# Pipeline audits

History of `/pipeline-audit`. Newest entry first.

## Open questions

- Are the slice limits right (about 15 criteria, 15 changed files)? They are estimates; check them against the first sliced stories (GT-11, GT-13, GT-14).
- Should repositories, migrations and seeds be tested against a real in-memory SQLite in Node? It needs a dev dependency. Decide before GT-13, the story with the schema changes.
- Is Sonnet strong enough for the `code-reviewer`? No review has been measured yet.

## Rejected ideas

- **Separate UI, database and test-writer agents**: each would read the same code again and pass its decisions on. A fresh `developer` per slice resets the context without that cost.
- **A test-runner agent**: a passing `yarn test` prints only about 160 characters when Claude runs it, so there is nothing to save.
- **Required device checks**: not every machine can run the app, so `/device-check` is manual and never blocks.

## Log

### 2026-12-21 — baseline

**Verdict:** a solid base, but big stories were not split and type errors could pass every check.

**Data:** no saved run of `team-lead`, `developer` or `code-reviewer`, so this audit is based on the config, the AC files and other sessions. Compare the next audit with these numbers:

| Measure | Value |
|---|---|
| Largest session (GT-7 refactor, main session, no subagents) | 66 turns, peak context 279K, cache read 13.3M, output 108K |
| `/ba` session for four stories | 31 turns, peak context 168K, cache read 3.9M, output 39K |
| Criteria per story | GT-11: 31, GT-12: 20, GT-13: 19, GT-14: 33 |
| Tests | 36 suites, 181 tests, 3 to 15 s |
| `npx tsc --noEmit` | passes, 12 s |
| `team-lead` skill | 11.9 KB before, under 6 KB after |

**Strong:** decisions settled in `/ba` before coding, Relevant Files in the AC, path-scoped rules, small `CLAUDE.md`, user approval before every commit, optional review on a cheaper model.

**Weak spots, all fixed in GT-10 except the last one:**
1. No type check in the required checks
2. No story size limit
3. The reviewer did not get the AC
4. The review diff left out new files and was pasted through the main session
5. `yarn test:u` accepted every snapshot change
6. No check of the start conditions: clean tree, fresh `develop`, merged dependencies
7. Different severity names in `team-lead` and `code-reviewer`
8. The migration rule said `drizzle-kit generate` always needs a terminal; it does not for new tables
9. Native behaviour is mocked in Jest: partly covered by the optional `/device-check`, real SQLite tests still undecided
