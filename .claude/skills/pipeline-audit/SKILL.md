---
name: pipeline-audit
description: Evaluates the Claude development pipeline itself (ba, team-lead, developer, code-reviewer, rules, checks) using real token usage and git history, compares it with earlier audits, and recommends fixes. Use when the user asks to audit, evaluate or check the development pipeline or its token usage. Not for reviewing application code.
argument-hint: "[days to look back, default 30]"
---

# pipeline-audit instructions

Evaluate the development pipeline, not the app code. Look back this many days (default 30): $ARGUMENTS

Work in the main session without subagents. Change nothing until the user approves.

## 1. Collect evidence

1. Read `.claude/pipeline-audits.md`: earlier results, open questions and rejected ideas.
2. Measure usage. The script prints numbers only, no conversation text:
   ```
   node .claude/skills/pipeline-audit/usage.js <days>
   ```
3. Read the config: `CLAUDE.md`, `.claude/agents/`, the `ba` and `team-lead` skills, `.claude/rules/`, `.husky/`, and the scripts in `package.json`. Use `git log` on these paths to see what changed since the last audit.
4. Look at the results: `git log origin/develop --since=<days>.days --stat --format="%h %ad %s" --date=short`. Note the size of each story and slice, and bugfixes that follow a story.
5. Read `.claude/device-checks.md` for old pending items and failures. Count criteria and slices in `.claude/AC/` if the files exist on this machine.
6. Run the required checks once, in parallel, and note time and output size: `npx tsc --noEmit`, `yarn test`, `yarn lint src/`.

Test a claim before reporting it when that is cheap. Use a scratch copy for anything that writes files. Never read or quote unrelated conversations.

## 2. Evaluate

| Area | Questions |
|---|---|
| Requirements | Did the developer return `needs-input` often? Were criteria missed or changed late? |
| Story size | Did slices stay near the limits (15 criteria, 15 files)? Which developer runs had the highest peak context? Should the limits change? |
| Token use | Where do the tokens go? Cost grows with turns × context size. Is anything read twice or pasted through the main session? Is always-loaded text too long? |
| Agents | Is each agent worth its cost? Did reviews find real problems? Would a cheaper model be enough? |
| Checks | Which kind of mistake can still pass every check? Did bugs reach `develop`? |
| Safety | Are approval, hooks and branch checks still working as written? |
| Device checks | Are pending items piling up? Is a risky one blocking later stories? |
| Consistency | Do the files contradict each other? Do paths, commands, status names and severity names match? Do rules still match the code? |

Rules for judging:
- Separate what was measured from what is an estimate. If there are too few runs to judge, say so instead of guessing.
- Suggest a new agent only when it needs a separate context or different tools, and its expected saving is larger than the cost of reading the code again.
- Prefer removing or shortening a rule over adding one.
- Do not suggest a rejected idea again unless there is new evidence; name the evidence.

## 3. Report

Start with a one-sentence verdict, then:
1. **Changes since the last audit**: better, worse, or not enough data, with numbers
2. **Strong aspects**: short
3. **Weak spots**: table with problem, evidence, fix; most important first
4. **Recommendation**: what to do now and what to leave alone

Then ask which fixes to apply.

## 4. After the user decides

1. Apply only the approved fixes and check that the changed files agree with each other.
2. Add an entry at the top of the log in `.claude/pipeline-audits.md`, in the same format as the existing ones, and update its open questions and rejected ideas. Do this even if nothing was changed. No personal data or conversation text.
3. Do not commit unless the user asks. Config changes need their own `task/GT-<n>` branch.
