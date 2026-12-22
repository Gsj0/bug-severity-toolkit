# Triage sheet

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
