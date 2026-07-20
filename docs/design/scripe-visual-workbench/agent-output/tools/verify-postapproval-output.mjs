import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(toolDirectory, '..');
const repositoryRoot = path.resolve(outputDirectory, '../../../..');
const failures = [];
const outputFiles = [
  '06-approved-design-language.md',
  '07-token-and-component-plan.md',
  '08-page-migration-ledger.md',
];
const planRelative = 'docs/plans/2026-07-19-scripe-full-ui-ux-migration.md';
const readOutput = (relative) =>
  fs.readFileSync(path.join(outputDirectory, relative), 'utf8');
const requireFile = (absolute, label) => {
  if (!fs.existsSync(absolute) || fs.statSync(absolute).size === 0) {
    failures.push('missing or empty: ' + label);
  }
};
const requireIncludes = (source, expected, label) => {
  if (!source.includes(expected)) failures.push(label + ': missing ' + expected);
};

for (const relative of outputFiles) {
  requireFile(path.join(outputDirectory, relative), relative);
}
requireFile(path.join(repositoryRoot, planRelative), planRelative);

const approved = readOutput('06-approved-design-language.md');
for (const expected of [
  'owner approved for production planning and phased implementation',
  'Direction A',
  'Command Canvas inspector',
  'Structured Atlas comfort',
  'Behavior-preservation boundary',
  'WCAG 2.2 AA',
]) {
  requireIncludes(approved, expected, 'approved language');
}

const components = readOutput('07-token-and-component-plan.md');
for (const expected of [
  'Canonical semantic roles',
  'Component migration contract',
  'Localization and RTL implementation',
  'Compatibility classification',
  'Foundation-audit refinement',
  'opt-in operational presentation',
]) {
  requireIncludes(components, expected, 'token/component plan');
}

const ledger = readOutput('08-page-migration-ledger.md');
const prefix = '| ' + String.fromCharCode(96) + '/';
const routeRows = ledger.split(String.fromCharCode(10)).filter((line) =>
  line.startsWith(prefix),
).length;
if (routeRows !== 145) failures.push('route rows: expected 145, found ' + routeRows);
for (const expected of ['Wave 1', 'Wave 2', 'Wave 3', 'Wave 4', 'Wave 5', 'Wave 6', 'Wave 7', 'Wave 8', '**145**']) {
  requireIncludes(ledger, expected, 'route ledger');
}

const plan = fs.readFileSync(path.join(repositoryRoot, planRelative), 'utf8');
for (const expected of [
  'Required execution skill: executing-plans',
  'test-driven-development',
  'Isolation prerequisite',
  'Batch A',
  'Batch B',
  'Batch C',
  'Batch D',
  'Batch E',
  'Batch F',
  'Batch G',
  'First execution checkpoint',
]) {
  requireIncludes(plan, expected, 'implementation plan');
}

const finalReport = path.join(outputDirectory, '11-final-report.md');
if (fs.existsSync(finalReport)) {
  failures.push('final report exists before final verification');
}

const result = {
  approvalArtifacts: outputFiles.length,
  routeRows,
  implementationPlan: planRelative,
  finalReportCreated: fs.existsSync(finalReport),
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
