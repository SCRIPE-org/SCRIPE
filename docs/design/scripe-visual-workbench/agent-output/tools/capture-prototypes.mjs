import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs/promises";
import path from "node:path";

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(toolDirectory, "..");
const repositoryRoot = path.resolve(outputDirectory, "../../../../");
const frontendRoot = path.join(repositoryRoot, "SCRIPE-Frontend");
const require = createRequire(path.join(frontendRoot, "package.json"));
const { chromium } = require("playwright");

const prototypeUrl = pathToFileURL(
  path.join(outputDirectory, "prototypes", "index.html"),
).href;
const evidenceRoot = path.join(outputDirectory, "evidence", "directions");

const scenarios = [
  { id: "01-login-dark", screen: "login", theme: "dark" },
  { id: "02-login-light", screen: "login", theme: "light" },
  { id: "03-overview-dark", screen: "overview", theme: "dark" },
  { id: "04-overview-light", screen: "overview", theme: "light" },
  { id: "05-admins-dark", screen: "admins", theme: "dark" },
  { id: "06-tenant-wizard-light", screen: "tenant", theme: "light" },
  { id: "07-api-key-dark", screen: "apikey", theme: "dark" },
  { id: "08-billing-light", screen: "billing", theme: "light" },
  { id: "09-edition-dark", screen: "edition", theme: "dark" },
  {
    id: "10-overview-ar-rtl",
    screen: "overview",
    theme: "light",
    locale: "ar",
  },
  {
    id: "11-admins-narrow",
    screen: "admins",
    theme: "dark",
    viewport: { width: 390, height: 844 },
  },
  {
    id: "12-admins-loading",
    screen: "admins",
    theme: "dark",
    state: "loading",
  },
  {
    id: "13-admins-empty",
    screen: "admins",
    theme: "light",
    state: "empty",
  },
  {
    id: "14-admins-error",
    screen: "admins",
    theme: "dark",
    state: "error",
  },
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = {
  generatedAt: new Date().toISOString(),
  source: path.relative(repositoryRoot, path.join(outputDirectory, "prototypes")),
  browser: "system Chrome via Playwright",
  scenarios: [],
};

try {
  for (const direction of ["a", "b", "c"]) {
    const directionDirectory = path.join(evidenceRoot, direction);
    await fs.mkdir(directionDirectory, { recursive: true });

    for (const scenario of scenarios) {
      const viewport = scenario.viewport ?? { width: 1440, height: 900 };
      const page = await browser.newPage({ viewportSize: viewport });
      const runtimeErrors = [];
      page.on("pageerror", (error) => runtimeErrors.push(`page: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") {
          runtimeErrors.push(`console: ${message.text()}`);
        }
      });

      const query = new URLSearchParams({
        direction,
        screen: scenario.screen,
        theme: scenario.theme,
        locale: scenario.locale ?? "en",
        ...(scenario.state ? { state: scenario.state } : {}),
      });
      const url = `${prototypeUrl}?${query}`;
      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);

      const checks = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
        const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
        const buttonsWithoutName = [...document.querySelectorAll("button")]
          .filter((button) => {
            const name =
              button.getAttribute("aria-label") ||
              button.getAttribute("aria-labelledby") ||
              button.textContent?.trim();
            return !name;
          })
          .length;
        const fieldsWithoutLabel = [
          ...document.querySelectorAll("input:not([type='hidden']), select, textarea"),
        ].filter((field) => {
          if (field.getAttribute("aria-label") || field.getAttribute("aria-labelledby")) {
            return false;
          }
          return !(field.id && document.querySelector(`label[for='${CSS.escape(field.id)}']`)) &&
            !field.closest("label");
        }).length;
        const brokenImages = [...document.images].filter(
          (image) => !image.complete || image.naturalWidth === 0,
        ).length;
        return {
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          mainLandmarks: document.querySelectorAll("main").length,
          duplicateIds,
          buttonsWithoutName,
          fieldsWithoutLabel,
          brokenImages,
          horizontalOverflow:
            document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          bodyTextLength: document.body.innerText.trim().length,
        };
      });

      const screenshotPath = path.join(directionDirectory, `${scenario.id}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: false });
      report.scenarios.push({
        direction,
        ...scenario,
        viewport,
        screenshot: path.relative(repositoryRoot, screenshotPath),
        runtimeErrors,
        checks,
        passed:
          runtimeErrors.length === 0 &&
          checks.duplicateIds.length === 0 &&
          checks.buttonsWithoutName === 0 &&
          checks.fieldsWithoutLabel === 0 &&
          checks.brokenImages === 0 &&
          !checks.horizontalOverflow &&
          checks.mainLandmarks === 1 &&
          checks.bodyTextLength > 0,
      });
      await page.close();
    }
  }
} finally {
  await browser.close();
}

report.summary = {
  total: report.scenarios.length,
  passed: report.scenarios.filter((scenario) => scenario.passed).length,
  failed: report.scenarios.filter((scenario) => !scenario.passed).length,
};

await fs.writeFile(
  path.join(evidenceRoot, "prototype-verification.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8",
);

console.log(JSON.stringify(report.summary));
if (report.summary.failed > 0) {
  process.exitCode = 1;
}
