import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(toolDirectory, "..");
const repositoryRoot = path.resolve(outputDirectory, "../../../..");
const requiredFiles = [
  "00-goal-and-constraints.md",
  "01-current-ui-audit.md",
  "02-route-and-state-inventory.md",
  "03-skill-and-tool-inventory.md",
  "04-design-directions.md",
  "05-direction-evaluation.md",
  "09-accessibility-rtl-and-responsive-audit.md",
  "10-visual-verification-index.md",
  "prototypes/index.html",
  "prototypes/styles.css",
  "prototypes/app.js",
  "evidence/directions/prototype-verification.json",
  "evidence/directions/prototype-contract-verification.json",
];

const failures = [];
for (const relative of requiredFiles) {
  const absolute = path.join(outputDirectory, relative);
  if (!fs.existsSync(absolute) || fs.statSync(absolute).size === 0) {
    failures.push(`missing or empty: ${relative}`);
  }
}

const reportPath = path.join(
  outputDirectory,
  "evidence",
  "directions",
  "prototype-verification.json",
);
if (fs.existsSync(reportPath)) {
  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  if (report.summary?.total !== 42 || report.summary?.passed !== 42 || report.summary?.failed !== 0) {
    failures.push(`unexpected prototype summary: ${JSON.stringify(report.summary)}`);
  }
  const screenshots = report.scenarios?.map(({ screenshot }) => screenshot) ?? [];
  if (new Set(screenshots).size !== 42) failures.push("prototype screenshot paths are not unique");
  for (const relative of screenshots) {
    const absolute = path.join(repositoryRoot, relative);
    if (!fs.existsSync(absolute) || fs.statSync(absolute).size < 10_000) {
      failures.push(`missing or undersized screenshot: ${relative}`);
    }
  }
}

const contractReportPath = path.join(
  outputDirectory,
  "evidence",
  "directions",
  "prototype-contract-verification.json",
);
if (fs.existsSync(contractReportPath)) {
  const report = JSON.parse(fs.readFileSync(contractReportPath, "utf8"));
  if (report.summary?.total !== 21 || report.summary?.passed !== 21 || report.summary?.failed !== 0) {
    failures.push(`unexpected prototype contract summary: ${JSON.stringify(report.summary)}`);
  }
}

const markdownFiles = requiredFiles.filter((file) => file.endsWith(".md"));
for (const relative of markdownFiles) {
  const absolute = path.join(outputDirectory, relative);
  if (!fs.existsSync(absolute)) continue;
  const source = fs.readFileSync(absolute, "utf8");
  const links = [...source.matchAll(/\]\((\.\.?\/[^)#]+)(?:#[^)]+)?\)/g)].map(
    (match) => match[1],
  );
  for (const link of links) {
    const target = path.resolve(path.dirname(absolute), decodeURIComponent(link));
    if (!fs.existsSync(target)) failures.push(`broken link in ${relative}: ${link}`);
  }
}

const result = {
  requiredFiles: requiredFiles.length,
  prototypeScenarios: 42,
  workflowContractScenarios: 21,
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
