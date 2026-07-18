import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs/promises";
import path from "node:path";

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(toolDirectory, "..");
const repositoryRoot = path.resolve(outputDirectory, "../../../..");
const requireFromFrontend = createRequire(
  path.join(repositoryRoot, "SCRIPE-Frontend", "package.json"),
);
const { chromium } = requireFromFrontend("@playwright/test");
const prototypeUrl = pathToFileURL(
  path.join(outputDirectory, "prototypes", "index.html"),
).href;

const screenContracts = {
  login: [
    ["main.login-page", 1],
    ["form.login-card", 1],
    ["input[type=email]", 1],
    ["input[type=password]", 1],
  ],
  overview: [
    [".metric-strip", 1],
    [".activity-list", 1],
    [".exception-list", 1],
    [".occupancy", 1],
  ],
  admins: [
    ["table", 1],
    ["tbody tr", 5],
    [".filter-bar", 1],
    ["button[aria-label^='Actions for']", 5],
  ],
  tenant: [
    ["form.wizard-content", 1],
    [".step", 4],
    [".choice", 3],
    ["textarea", 1],
  ],
  apikey: [
    ["[role=dialog][aria-modal=true]", 1],
    [".scope-option", 4],
    ["#key-expiry", 1],
  ],
  billing: [
    [".chart[role=img]", 1],
    [".bar", 12],
    ["table", 1],
  ],
  edition: [
    ["[role=tablist]", 1],
    ["[role=tab]", 3],
    ["details.config-section", 1],
    ["details.config-section[open]", 1],
    ["[role=switch]", 3],
    ["button.danger", 1],
  ],
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];
try {
  for (const direction of ["a", "b", "c"]) {
    for (const [screen, contracts] of Object.entries(screenContracts)) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        `${prototypeUrl}?${new URLSearchParams({ direction, screen, theme: "dark", locale: "en" })}`,
        { waitUntil: "load" },
      );
      const checks = [];
      for (const [selector, minimum] of contracts) {
        const actual = await page.locator(selector).count();
        checks.push({ selector, minimum, actual, passed: actual >= minimum });
      }
      if (screen === "edition") {
        const destructiveName = await page.locator("button.danger").first().innerText();
        checks.push({
          selector: "button.danger accessible text",
          expected: "Archive edition",
          actual: destructiveName.trim(),
          passed: destructiveName.trim() === "Archive edition",
        });
      }
      results.push({
        direction,
        screen,
        errors,
        checks,
        passed: errors.length === 0 && checks.every(({ passed }) => passed),
      });
      await page.close();
    }
  }
} finally {
  await browser.close();
}

const report = {
  generatedAt: new Date().toISOString(),
  browser: "system Chrome via Playwright",
  summary: {
    total: results.length,
    passed: results.filter(({ passed }) => passed).length,
    failed: results.filter(({ passed }) => !passed).length,
  },
  results,
};
await fs.writeFile(
  path.join(outputDirectory, "evidence", "directions", "prototype-contract-verification.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8",
);
console.log(JSON.stringify(report.summary));
if (report.summary.failed) process.exitCode = 1;
