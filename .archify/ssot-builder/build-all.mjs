import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { FULLSTACK_SPECS } from "./specs-fullstack.mjs";
import { BACKEND_SPECS } from "./specs-backend.mjs";
import { FRONTEND_SPECS } from "./specs-frontend.mjs";

const ARCHIFY_SKILL_DIR = "d:\\01_PROJECTS\\SCRIPE\\.agents\\skills\\archify";
const CHECKER_SCRIPT = path.join(ARCHIFY_SKILL_DIR, "scripts", "check-render-output.mjs");
const DOCS_PUBLIC_HUB = "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Docs-Portal\\public\\archify-hub";
const DOCS_SPECS_DIR = path.join(DOCS_PUBLIC_HUB, "specs");
const ARCHIFY_WORKSPACE_DIR = "d:\\01_PROJECTS\\SCRIPE\\.archify\\scripe-ssot";

fs.mkdirSync(DOCS_PUBLIC_HUB, { recursive: true });
fs.mkdirSync(DOCS_SPECS_DIR, { recursive: true });
fs.mkdirSync(ARCHIFY_WORKSPACE_DIR, { recursive: true });

const ALL_SPECS = [...FULLSTACK_SPECS, ...BACKEND_SPECS, ...FRONTEND_SPECS];

function getRendererPath(mode) {
  return path.join(ARCHIFY_SKILL_DIR, "renderers", mode, `render-${mode}.mjs`);
}

const manifestItems = [];
let failedCount = 0;

console.log(`=== Building & Verifying ${ALL_SPECS.length} SCRIPE Archify SSOT Artifacts ===\n`);

for (const item of ALL_SPECS) {
  const isExplainer = item.mode === "explainer";
  const ext = isExplainer ? ".archify.md" : `.${item.mode}.json`;
  const specFileName = `${item.id}${ext}`;
  const htmlFileName = `${item.id}.html`;

  const specPathPublic = path.join(DOCS_SPECS_DIR, specFileName);
  const specPathWorkspace = path.join(ARCHIFY_WORKSPACE_DIR, specFileName);
  const htmlPathPublic = path.join(DOCS_PUBLIC_HUB, htmlFileName);
  const htmlPathWorkspace = path.join(ARCHIFY_WORKSPACE_DIR, htmlFileName);

  const rawContent = isExplainer
    ? item.content
    : JSON.stringify(item.spec, null, 2);

  fs.writeFileSync(specPathPublic, rawContent, "utf8");
  fs.writeFileSync(specPathWorkspace, rawContent, "utf8");

  const rendererScript = getRendererPath(item.mode);
  const env = {
    ...process.env,
    ARCHIFY_REPO_ROOT: item.repoDir,
    ARCHIFY_QUALITY_PROFILE: "showcase",
  };

  process.stdout.write(`-> Rendering [${item.pillar.toUpperCase()}] [${item.mode}] ${item.id} ... `);
  try {
    execFileSync("node", [rendererScript, specPathPublic, htmlPathPublic], {
      cwd: item.repoDir,
      env,
      stdio: "pipe",
    });

    fs.copyFileSync(htmlPathPublic, htmlPathWorkspace);

    const checkOut = execFileSync("node", [CHECKER_SCRIPT, htmlPathPublic], {
      cwd: item.repoDir,
      env,
      encoding: "utf8",
    });
    const checkResult = JSON.parse(checkOut);
    if (!checkResult.ok) {
      console.log("CHECK FAILED!");
      console.error(checkOut);
      failedCount++;
    } else {
      const sizeKb = (fs.statSync(htmlPathPublic).size / 1024).toFixed(1);
      console.log(`PASS (${sizeKb} KB)`);
      manifestItems.push({
        id: item.id,
        pillar: item.pillar,
        mode: item.mode,
        title: item.title,
        subtitle: item.subtitle,
        description: item.description,
        htmlUrl: `/archify-hub/${htmlFileName}`,
        specUrl: `/archify-hub/specs/${specFileName}`,
        sizeKb: Number(sizeKb),
        verified: true,
        checkSummary: {
          mode: checkResult.mode,
          qualityProfile: checkResult.qualityProfile || "showcase",
          nodeCount: checkResult.nodeCount ?? null,
          edgeCount: checkResult.edgeCount ?? null,
          sectionCount: checkResult.sectionCount ?? null,
        },
      });
    }
  } catch (err) {
    console.log("ERROR!");
    console.error(err.stdout?.toString() || "", err.stderr?.toString() || "", err.message);
    failedCount++;
  }
}

const manifest = {
  generatedAt: new Date().toISOString(),
  version: "6.0-SSOT",
  totalArtifacts: manifestItems.length,
  allPassedVerification: failedCount === 0,
  pillars: {
    fullstack: manifestItems.filter((i) => i.pillar === "fullstack").length,
    backend: manifestItems.filter((i) => i.pillar === "backend").length,
    frontend: manifestItems.filter((i) => i.pillar === "frontend").length,
  },
  items: manifestItems,
};

fs.writeFileSync(
  path.join(DOCS_PUBLIC_HUB, "manifest.json"),
  JSON.stringify(manifest, null, 2),
  "utf8"
);
fs.writeFileSync(
  path.join(ARCHIFY_WORKSPACE_DIR, "manifest.json"),
  JSON.stringify(manifest, null, 2),
  "utf8"
);

console.log(`\n=== Done: ${manifestItems.length}/${ALL_SPECS.length} verified. Failures: ${failedCount} ===`);
if (failedCount > 0) {
  process.exit(1);
}
