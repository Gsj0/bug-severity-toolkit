// A bug report is only useful if someone else can act on it.
const REQUIRED = [
  ['title', 'a title that names the broken thing'],
  ['steps', 'steps to reproduce'],
  ['expected', 'what should have happened'],
  ['actual', 'what happened instead'],
  ['environment', 'where it happened'],
  ['evidence', 'a screenshot, log or request id'],
];

export function lintReport(report) {
  const missing = [];
  for (const [field, why] of REQUIRED) {
    const value = report[field];
    const empty = value === undefined || value === null || (Array.isArray(value) ? value.length === 0 : String(value).trim() === '');
    if (empty) missing.push({ field, why });
  }
  const warnings = [];
  if (Array.isArray(report.steps) && report.steps.length === 1) {
    warnings.push('one step is usually not a reproduction');
  }
  if (typeof report.title === 'string' && /^(bug|issue|problem|broken)$/i.test(report.title.trim())) {
    warnings.push('the title says nothing about what broke');
  }
  if (typeof report.actual === 'string' && /works|does not work|not working/i.test(report.actual) && report.actual.length < 40) {
    warnings.push('"does not work" is not an observation');
  }
  if (report.severity || report.priority) {
    warnings.push('the reporter assigned severity or priority; that is the triager\'s call');
  }
  return { missing, warnings, actionable: missing.length === 0 };
}
