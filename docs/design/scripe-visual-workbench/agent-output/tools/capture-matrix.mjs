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
const sourceUrl = pathToFileURL(
  path.join(outputDirectory, "prototypes", "index.html"),
).href;
const evidenceRoot = path.join(outputDirectory, "evidence", "directions");

const scenarios = [
  ["01-login-dark", "login", "dark"],
  ["02-login-light", "login", "light"],
  ["03-overview-dark", "overview", "dark"],
  ["04-overview-light", "overview", "light"],
  ["05-admins-dark", "admins", "dark"],
  ["06-tenant-wizard-light", "tenant", "light"],
  ["07-api-key-dark", "apikey", "dark"],
  ["08-billing-light", "billing", "light"],
  ["09-edition-dark", "edition", "dark"],
  ["10-overview-ar-rtl", "overview", "light", "ar"],
  ["11-admins-narrow", "admins", "dark", "en", "default", 390, 844],
  ["12-admins-loading", "admins", "dark", "en", "loading"],
  ["13-admins-empty", "admins", "light", "en", "empty"],
  ["14-admins-error", "admins", "dark", "en", "error"],
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = {
  generatedAt: new Date().toISOString(),
  browser: "system Chrome via Playwright",
  scenarios: [],
};

try {
  for (const direction of ["a", "b", "c"]) {
    const targetDirectory = path.join(evidenceRoot, direction);
    await fs.mkdir(targetDirectory, { recursive: true });
    for (const [id, screen, theme, locale = "en", state = "default", width = 1440, height = 900] of scenarios) {
      const page = await browser.newPage({ viewport: { width, height } });
      const runtimeErrors = [];
      page.on("pageerror", (error) => runtimeErrors.push(`page: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") runtimeErrors.push(`console: ${message.text()}`);
      });
      const query = new URLSearchParams({ direction, screen, theme, locale });
      if (state !== "default") query.set("state", state);
      await page.goto(`${sourceUrl}?${query}`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const checks = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
        const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
        const unnamedButtons = [...document.querySelectorAll("button")].filter(
          (button) =>
            !(button.getAttribute("aria-label") || button.getAttribute("aria-labelledby") || button.textContent?.trim()),
        ).length;
        const unlabeledFields = [...document.querySelectorAll("input:not([type=hidden]), select, textarea")].filter(
          (field) =>
            !(field.getAttribute("aria-label") || field.getAttribute("aria-labelledby")) &&
            !(field.id && document.querySelector(`label[for='${CSS.escape(field.id)}']`)) &&
            !field.closest("label"),
        ).length;
        return {
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          mains: document.querySelectorAll("main").length,
          duplicateIds,
          unnamedButtons,
          unlabeledFields,
          brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).length,
          horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          textLength: document.body.innerText.trim().length,
        };
      });
      const screenshot = path.join(targetDirectory, `${id}.png`);
      await page.screenshot({ path: screenshot });
      const passed =
        runtimeErrors.length === 0 &&
        checks.duplicateIds.length === 0 &&
        checks.unnamedButtons === 0 &&
        checks.unlabeledFields === 0 &&
        checks.brokenImages === 0 &&
        !checks.horizontalOverflow &&
        checks.mains === 1 &&
        checks.textLength > 0;
      report.scenarios.push({
        direction,
        id,
        screen,
        theme,
        locale,
        state,
        viewport: { width, height },
        screenshot: path.relative(repositoryRoot, screenshot),
        runtimeErrors,
        checks,
        passed,
      });
      await page.close();
    }
  }
} finally {
  await browser.close();
}

report.summary = {
  total: report.scenarios.length,
  passed: report.scenarios.filter(({ passed }) => passed).length,
  failed: report.scenarios.filter(({ passed }) => !passed).length,
};
await fs.writeFile(
  path.join(evidenceRoot, "prototype-verification.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8",
);
console.log(JSON.stringify(report.summary));
if (report.summary.failed) process.exitCode = 1;
