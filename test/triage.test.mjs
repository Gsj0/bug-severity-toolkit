import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { severityOf, priorityOf, triage, SEVERITY_ORDER } from '../src/severity.mjs';
import { lintReport } from '../src/lint.mjs';

const rank = (s) => SEVERITY_ORDER.indexOf(s); // S1 = 3, higher is worse
const impacts = ['security', 'data-loss', 'money', 'outage', 'broken-flow', 'degraded', 'cosmetic'];
const scopes = ['all', 'many', 'some', 'one'];

test('security and data-loss are always S1, whatever the scope', () => {
  for (const impact of ['security', 'data-loss']) {
    for (const scope of scopes) {
      assert.equal(severityOf({ impact, scope }), 'S1', `${impact} for ${scope}`);
    }
  }
});

test('an outage never ranks at or below a cosmetic issue', () => {
  for (const scope of scopes) {
    assert.ok(rank(severityOf({ impact: 'outage', scope })) > rank(severityOf({ impact: 'cosmetic', scope })), `at scope ${scope}`);
  }
});

test('raising impact never lowers severity', () => {
  for (let i = 1; i < impacts.length; i += 1) {
    for (const scope of scopes) {
      const lower = rank(severityOf({ impact: impacts[i], scope }));
      const higher = rank(severityOf({ impact: impacts[i - 1], scope }));
      assert.ok(higher >= lower, `${impacts[i - 1]} vs ${impacts[i]} at ${scope}`);
    }
  }
});

test('widening scope never lowers severity', () => {
  for (const impact of impacts) {
    for (let i = 1; i < scopes.length; i += 1) {
      const narrower = rank(severityOf({ impact, scope: scopes[i] }));
      const wider = rank(severityOf({ impact, scope: scopes[i - 1] }));
      assert.ok(wider >= narrower, `${impact} at ${scopes[i - 1]} vs ${scopes[i]}`);
    }
  }
});

test('priority never sits below the severity it came from', () => {
  // S1 bugs must not be P3, and so on: a fix window cannot be looser than the severity.
  const floor = { S1: 'P1', S2: 'P2', S3: 'P3', S4: 'P4' };
  for (const impact of impacts) {
    for (const scope of scopes) {
      for (const frequency of ['always', 'sometimes', 'rare']) {
        for (const workaround of ['none', 'easy']) {
          const t = triage({ impact, scope, frequency, workaround });
          const p = Number(t.priority[1]);
          const s = Number(t.severity[1]);
          assert.ok(p <= s, `${impact}/${scope} came out ${t.severity} ${t.priority}`);
        }
      }
    }
  }
});

test('a complete report is actionable', () => {
  const report = { title: 'Cart badge shows 0', steps: ['Add item', 'Look at badge'], expected: '1', actual: '0 until reload', environment: 'demo', evidence: 'shot.png' };
  assert.equal(lintReport(report).actionable, true);
});

test('each missing field is named', () => {
  const base = { title: 't', steps: ['a', 'b'], expected: 'e', actual: 'a', environment: 'x', evidence: 'y' };
  for (const field of Object.keys(base)) {
    const report = { ...base };
    delete report[field];
    const result = lintReport(report);
    assert.equal(result.actionable, false, `${field} should be required`);
    assert.ok(result.missing.some((m) => m.field === field));
  }
});

test('a report that assigns its own severity gets a warning', () => {
  const report = { title: 'Sort order', steps: ['a', 'b'], expected: 'e', actual: 'a', environment: 'x', evidence: 'y', severity: 'S1' };
  assert.ok(lintReport(report).warnings.some((w) => w.includes('triager')));
});

test('the sample sheet triages every report', () => {
  const bugs = JSON.parse(readFileSync('data/bugs.json', 'utf8')).bugs;
  for (const bug of bugs) {
    const t = triage(bug);
    assert.ok(SEVERITY_ORDER.includes(t.severity));
    assert.ok(t.fixWindow);
  }
});
