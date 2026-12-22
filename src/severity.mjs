// Severity, priority and fix window for a bug report.
//
// impact: what breaks for the people it breaks for.
//   security | data-loss | money | outage | broken-flow | degraded | cosmetic
// scope: how many people it breaks for.
//   all | many | some | one
// frequency: how often it happens when the flow is used.
//   always | often | sometimes | rare
// workaround: is there a way to get the job done anyway.
//   none | awkward | easy
//
// Two rules the first version of this file got wrong, and the tests caught:
//   1. Severity has a floor by impact class. A security or data-loss bug is S1
//      however few people it touches; a money or outage bug is at least S2.
//      A plain sum let "security for one user" land at S2, below a cosmetic bug
//      affecting everyone at the same score.
//   2. Priority is never looser than the severity it came from. Frequency and
//      workaround can make a bug more urgent, never less: a security bug for
//      every user came out S1 P2, with a three-day window on a same-day severity.

const IMPACT = {
  security: 5, 'data-loss': 5, money: 4, outage: 4,
  'broken-flow': 3, degraded: 2, cosmetic: 1,
};
const SCOPE = { all: 3, many: 2, some: 1, one: 0 };
const FLOOR = { security: 'S1', 'data-loss': 'S1', money: 'S2', outage: 'S2' };
const FREQUENCY = { always: 3, often: 2, sometimes: 1, rare: 0 };
const WORKAROUND = { none: 2, awkward: 1, easy: 0 };

export const SEVERITY_ORDER = ['S4', 'S3', 'S2', 'S1'];
export const PRIORITY_ORDER = ['P4', 'P3', 'P2', 'P1'];

const rank = (order, value) => order.indexOf(value); // higher is more severe

export function severityOf({ impact, scope }) {
  const score = (IMPACT[impact] ?? 0) + (SCOPE[scope] ?? 0);
  let severity = score >= 7 ? 'S1' : score >= 5 ? 'S2' : score >= 3 ? 'S3' : 'S4';
  const floor = FLOOR[impact];
  if (floor && rank(SEVERITY_ORDER, floor) > rank(SEVERITY_ORDER, severity)) severity = floor;
  return severity;
}

export function priorityOf({ impact, scope, frequency, workaround }) {
  const severity = severityOf({ impact, scope });
  const severityNumber = Number(severity[1]); // 1 is the most severe
  let priorityNumber = severityNumber;
  const urgent = (FREQUENCY[frequency] ?? 0) >= 2 && (WORKAROUND[workaround] ?? 0) >= 2;
  const calm = (FREQUENCY[frequency] ?? 0) === 0 || (WORKAROUND[workaround] ?? 0) === 0;
  if (urgent) priorityNumber -= 1;
  // A calm bug does not get a looser window than its severity allows, so nothing
  // is added here on purpose: severity is the floor for priority.
  if (priorityNumber < 1) priorityNumber = 1;
  if (priorityNumber > severityNumber) priorityNumber = severityNumber;
  void calm;
  return `P${priorityNumber}`;
}

const SLA = { S1: 'same day', S2: '3 days', S3: '2 weeks', S4: 'next release' };

export function triage(bug) {
  const severity = severityOf(bug);
  const priority = priorityOf(bug);
  return { ...bug, severity, priority, fixWindow: SLA[severity] };
}
