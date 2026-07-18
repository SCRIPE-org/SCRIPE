import { createRequire } from "node:module";

const requireFromFrontend = createRequire(
  "D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/package.json"
);
const { chromium } = requireFromFrontend("@playwright/test");

const targetUrl = process.argv[2] || "http://localhost:3000/login";
const screenshotPath = process.argv[3];
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  colorScheme: "dark",
  locale: "en-US",
});

const consoleMessages = [];
const pageErrors = [];
const failedRequests = [];
const errorResponses = [];

page.on("console", (message) => {
  consoleMessages.push({ type: message.type(), text: message.text() });
});
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("requestfailed", (request) => {
  failedRequests.push({
    url: request.url(),
    method: request.method(),
    failure: request.failure()?.errorText,
  });
});
page.on("response", (response) => {
  if (response.status() >= 400) {
    errorResponses.push({ status: response.status(), url: response.url() });
  }
});

const response = await page.goto(targetUrl, {
  waitUntil: "domcontentloaded",
  timeout: 45_000,
});
await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
await page.waitForTimeout(2_000);

const runtime = await page.evaluate(() => {
  const bodyStyle = window.getComputedStyle(document.body);
  return {
    htmlClass: document.documentElement.className,
    htmlLang: document.documentElement.lang,
    htmlDir: document.documentElement.dir,
    bodyTextLength: document.body.innerText.trim().length,
    bodyChildCount: document.body.children.length,
    formCount: document.querySelectorAll("form").length,
    inputCount: document.querySelectorAll("input").length,
    buttonCount: document.querySelectorAll("button").length,
    bodyBackground: bodyStyle.backgroundColor,
    bodyVisibility: bodyStyle.visibility,
    bodyDisplay: bodyStyle.display,
  };
});

if (screenshotPath) {
  await page.screenshot({ path: screenshotPath, fullPage: false });
}

console.log(
  JSON.stringify(
    {
      targetUrl,
      finalUrl: page.url(),
      status: response?.status(),
      title: await page.title(),
      runtime,
      consoleMessages,
      pageErrors,
      failedRequests,
      errorResponses,
    },
    null,
    2
  )
);

await browser.close();
