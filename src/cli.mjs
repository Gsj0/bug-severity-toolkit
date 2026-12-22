import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { triage } from './severity.mjs';
import { lintReport } from './lint.mjs';

const file = process.argv[2] || 'data/bugs.json';
const bugs = JSON.parse(readFileSync(file, 'utf8')).bugs;

const rows = bugs.map((bug) => {
  const t = triage(bug);
  const l = lintReport(bug);
  return { ...t, ...l };
});

const lines = [];
lines.push('# Triage sheet');
lines.push('');
lines.push(`${rows.length} reports. Severity comes from impact and scope; priority adds how often it happens and whether there is a way around it.`);
lines.push('');
lines.push('| Bug | Title | Impact | Scope | Severity | Priority | Fix window | Actionable |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  lines.push(`| ${r.id} | ${r.title} | ${r.impact} | ${r.scope} | ${r.severity} | ${r.priority} | ${r.fixWindow} | ${r.actionable ? 'yes' : `no: missing ${r.missing.map((m) => m.field).join(', ')}`} |`);
}
lines.push('');
lines.push('## What the report is missing');
lines.push('');
for (const r of rows) {
  if (!r.missing.length && !r.warnings.length) continue;
  lines.push(`**${r.id} ${r.title}**`);
  for (const m of r.missing) lines.push(`- missing ${m.field}: ${m.why}`);
  for (const w of r.warnings) lines.push(`- ${w}`);
  lines.push('');
}

mkdirSync('results', { recursive: true });
writeFileSync('results/triage.md', lines.join('\n') + '\n');
console.log(lines.join('\n'));
