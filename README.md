# Severity is a floor, not a sum

A bug report goes in, a severity, a priority and a fix window come out, and the report is checked for the things that make it impossible to act on. Nine tests hold the model to two rules, and the first version of the model failed both.

## What it does

`node src/cli.mjs data/bugs.json` reads a file of bug reports and writes `results/triage.md`.

Each report gets:

- **severity** from impact and scope: what breaks, for how many people.
- **priority** from severity plus frequency and workaround. Frequency and workaround can make a bug more urgent than its severity, never less.
- **a fix window** tied to the severity: same day for S1, three days for S2, two weeks for S3, next release for S4.
- **a lint** for the report itself: a missing reproduction step, a missing expected or actual result, no environment, no evidence, a title that says nothing, or a reporter who assigned their own severity.

## The two things the tests caught

The first version computed severity as `impact + scope` and priority as a separate sum of all four fields. Nine tests, two red:

**"security for one user" came out S2.** A sum lets a small scope drag a security bug down to the same level as a cosmetic bug affecting everyone: security is 5 and scope is 0, so 5, while cosmetic is 1 and scope is 3, so 4. One point apart, and the security bug is not even S1.

**"security for every user" came out S1 P2.** Severity and priority were computed from two different sums, so they disagreed: a security bug affecting everyone got a same-day severity and a three-day priority. A fix window looser than the severity it came from is exactly the bug a triage model exists to prevent.

The fix is two rules, both in the tests:

1. **Severity has a floor by impact class.** Security and data loss are S1 whatever the scope. Money and outages are at least S2. Scope can raise a severity, never lower it below the floor.
2. **Priority is never looser than its severity.** Frequency and workaround move a bug up, not down: severity is the floor for priority.

All nine tests pass now.

## The sheet

8 reports. Severity comes from impact and scope; priority adds how often it happens and whether there is a way around it.

| Bug | Title | Impact | Scope | Severity | Priority | Fix window | Actionable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B-01 | Refund button charges the card a second time | money | some | S2 | P1 | 3 days | yes |
| B-02 | Cart badge shows 0 after adding an item | broken-flow | all | S2 | P2 | 3 days | yes |
| B-03 | Order confirmation email leaks the previous customer's address | data-loss | one | S1 | P1 | same day | yes |
| B-04 | Checkout page is slow | degraded | all | S2 | P2 | 3 days | yes |
| B-05 | Footer link colour is off by one shade | cosmetic | all | S3 | P3 | 2 weeks | yes |
| B-06 | Session stays valid after logout | security | one | S1 | P1 | same day | yes |
| B-07 | Login | outage | some | S2 | P1 | 3 days | no: missing evidence |
| B-08 | Sort by price ignores the decimal | degraded | many | S3 | P3 | 2 weeks | yes |

## What the report is missing

**B-04 Checkout page is slow**
- one step is usually not a reproduction

**B-05 Footer link colour is off by one shade**
- one step is usually not a reproduction

**B-07 Login**
- missing evidence: a screenshot, log or request id
- one step is usually not a reproduction
- "does not work" is not an observation

**B-08 Sort by price ignores the decimal**
- the reporter assigned severity or priority; that is the triager's call

B-07 is the one the lint catches: a report called "Login" with a single step, an actual result of "Does not work", and no evidence. It still triages to S2 P1, because the model can rank it, but nobody could reproduce it, so the lint says it is not actionable and names what is missing.

## What it does not do

- The weights are mine. Another team would weigh money above data loss, or treat an outage for one customer as S4. The model is a starting point to argue with, not a standard.
- It ranks reports; it does not decide whether the bug is real. A confident report with no reproduction still gets a severity, and the lint is what stops it.
- No integration with a tracker. It reads a JSON file and writes a markdown sheet.

## How to run it

```bash
npm test        # the nine rules, including the two the first model broke
npm run triage  # reads data/bugs.json, writes results/triage.md
```

## Links

- X post: https://x.com/usifZcs/status/2135325467343556769
- Bluesky post: https://bsky.app/profile/usifz.bsky.social/post/3n5auqbrzos2o
- Write-up: https://dev.to/usifz/severity-is-a-floor-not-a-sum-45k
- Repository: https://github.com/Gsj0/bug-severity-toolkit
- Tags: #QA #Testing #BugReports #Triage
