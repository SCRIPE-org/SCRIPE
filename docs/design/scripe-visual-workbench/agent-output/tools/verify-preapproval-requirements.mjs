import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(toolDirectory, "..");
const repositoryRoot = path.resolve(outputDirectory, "../../../..");
const failures = [];
const read = (relative) =>
  fs.readFileSync(path.join(outputDirectory, relative), "utf8");
const requireIncludes = (source, expected, label) => {
  if (!source.includes(expected)) failures.push(`${label}: missing ${expected}`);
};

const directions = read("04-design-directions.md");
for (const name of [
  "Direction A — Operational Ledger",
  "Direction B — Command Canvas",
  "Direction C — Structured Atlas",
]) {
  requireIncludes(directions, name, "direction artifact");
}

for (const dimension of [
  "Shell and navigation",
  "Canvas, surface, elevated, overlay hierarchy",
  "Page hierarchy",
  "Typography scale and weights",
  "Spacing and density",
  "Radius and borders",
  "Buttons and actions",
  "Inputs and validation",
  "Tables and row actions",
  "Cards and summaries",
  "Tabs",
  "Accordions",
  "Steppers",
  "Modals and drawers",
  "Dashboards and analytics",
  "Icon strategy",
  "Semantic color strategy",
  "Brand expression",
  "Light-theme strategy",
  "Dark-theme strategy",
  "Arabic/RTL behavior",
  "Responsive behavior",
  "Accessibility posture",
  "Motion posture",
  "Implementation cost and risk",
]) {
  requireIncludes(directions, `| ${dimension} |`, "design-system contract");
}

const evaluation = read("05-direction-evaluation.md");
const exactMatrix = [
  ["Operational clarity and scanability", "10"],
  ["Information hierarchy", "10"],
  ["Dense-table usability", "8"],
  ["Form and wizard efficiency", "8"],
  ["Modal and drawer behavior", "6"],
  ["Long-session comfort", "8"],
  ["Brand recognition without saturation", "7"],
  ["Light-theme quality", "7"],
  ["Dark-theme quality", "7"],
  ["Arabic/RTL quality", "7"],
  ["Accessibility and keyboard clarity", "9"],
  ["Responsive behavior", "6"],
  ["Distinctiveness / avoids generic AI look", "7"],
  ["Design-system coherence", "7"],
  ["Implementation risk and migration cost", "6"],
  ["Visual regression testability", "4"],
];
for (const [criterion, weight] of exactMatrix) {
  requireIncludes(evaluation, `| ${criterion} | ${weight} |`, "exact evaluation matrix");
}
requireIncludes(evaluation, "538 / 585 · 92.0%", "Direction A weighted result");
requireIncludes(evaluation, "482.5 / 585 · 82.5%", "Direction B weighted result");
requireIncludes(evaluation, "521 / 585 · 89.1%", "Direction C weighted result");

const visualReport = JSON.parse(
  read("evidence/directions/prototype-verification.json"),
);
const contractReport = JSON.parse(
  read("evidence/directions/prototype-contract-verification.json"),
);
if (
  visualReport.summary?.total !== 42 ||
  visualReport.summary?.passed !== 42 ||
  visualReport.summary?.failed !== 0
) {
  failures.push(`visual matrix summary: ${JSON.stringify(visualReport.summary)}`);
}
if (
  contractReport.summary?.total !== 21 ||
  contractReport.summary?.passed !== 21 ||
  contractReport.summary?.failed !== 0
) {
  failures.push(`workflow contract summary: ${JSON.stringify(contractReport.summary)}`);
}

for (const direction of ["a", "b", "c"]) {
  const scenarios = visualReport.scenarios.filter(
    (scenario) => scenario.direction === direction,
  );
  const screens = new Set(scenarios.map(({ screen }) => screen));
  for (const screen of [
    "login",
    "overview",
    "admins",
    "tenant",
    "apikey",
    "billing",
    "edition",
  ]) {
    if (!screens.has(screen)) failures.push(`${direction}: missing screen ${screen}`);
  }
  if (!scenarios.some(({ theme }) => theme === "light")) failures.push(`${direction}: no light evidence`);
  if (!scenarios.some(({ theme }) => theme === "dark")) failures.push(`${direction}: no dark evidence`);
  if (!scenarios.some(({ locale }) => locale === "ar")) failures.push(`${direction}: no Arabic evidence`);
  if (!scenarios.some(({ viewport }) => viewport.width === 390)) failures.push(`${direction}: no narrow evidence`);
  for (const state of ["loading", "empty", "error"]) {
    if (!scenarios.some((scenario) => scenario.state === state)) {
      failures.push(`${direction}: no ${state} evidence`);
    }
  }
}

requireIncludes(read("02-route-and-state-inventory.md"), "145", "route inventory");
requireIncludes(read("03-skill-and-tool-inventory.md"), "Used: traced the blank runtime", "debugging skill evidence");
requireIncludes(read("03-skill-and-tool-inventory.md"), "Used: the requirement audit caught", "verification skill evidence");
requireIncludes(read("01-current-ui-audit.md"), "stale/missing chunks", "runtime limitation evidence");
requireIncludes(read("09-accessibility-rtl-and-responsive-audit.md"), "WCAG 2.2 AA", "accessibility target");

for (const postApproval of [
  "06-approved-design-language.md",
  "07-token-and-component-plan.md",
  "08-page-migration-ledger.md",
  "11-final-report.md",
]) {
  if (fs.existsSync(path.join(outputDirectory, postApproval))) {
    failures.push(`post-approval artifact exists before direction approval: ${postApproval}`);
  }
}

const baseline = path.join(
  repositoryRoot,
  "reports",
  "SCRIPE_Design_Discovery_Baseline_2026-07-18.md",
);
if (!fs.existsSync(baseline) || fs.statSync(baseline).size === 0) {
  failures.push("missing repository-grounded design discovery baseline report");
}

const result = {
  directions: 3,
  explicitDesignDimensions: 25,
  exactEvaluationCriteria: exactMatrix.length,
  visualMatrixScenarios: visualReport.summary?.total,
  workflowContractScenarios: contractReport.summary?.total,
  postApprovalArtifactsCreated: 0,
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
