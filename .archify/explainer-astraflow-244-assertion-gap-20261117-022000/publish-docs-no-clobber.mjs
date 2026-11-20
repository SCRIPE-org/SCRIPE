import fs from "node:fs";
import path from "node:path";

const [portalRootArg, renderedHtmlArg, sourceSpecArg] = process.argv.slice(2);
if (!portalRootArg || !renderedHtmlArg || !sourceSpecArg) {
  throw new Error("Usage: node publish-docs-no-clobber.mjs <portal-root> <rendered-html> <source-spec>");
}

const portalRoot = path.resolve(portalRootArg);
const renderedHtml = path.resolve(renderedHtmlArg);
const sourceSpec = path.resolve(sourceSpecArg);
const id = "backend-astraflow-244-assertion-stop";
const manifestPath = path.join(portalRoot, "public/archify-hub/manifest.json");
const htmlPath = path.join(portalRoot, `public/archify-hub/${id}.html`);
const specPath = path.join(portalRoot, `public/archify-hub/specs/${id}.archify.md`);

if (!fs.existsSync(renderedHtml) || !fs.existsSync(sourceSpec)) {
  throw new Error("The checked HTML or source Archify spec is missing.");
}
if (!fs.readFileSync(sourceSpec).equals(fs.readFileSync(specPath))) {
  throw new Error("The Docs Portal spec does not match the reviewed source spec.");
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (manifest.items.some(item => item.id === id)) {
  throw new Error(`Manifest entry ${id} already exists; refusing to overwrite it.`);
}
if (fs.existsSync(htmlPath)) {
  throw new Error(`Output ${htmlPath} already exists; refusing to overwrite it.`);
}

const htmlBytes = fs.statSync(renderedHtml).size;
fs.copyFileSync(renderedHtml, htmlPath, fs.constants.COPYFILE_EXCL);

manifest.items.push({
  id,
  pillar: "backend",
  mode: "explainer",
  title: "SCRIPE Backend AstraFlow 2.4.4 Assertion Migration Stop",
  subtitle: "Confirmed public API gaps, preserved failure reasons, and the .NET 10 resume gate",
  description: "A verified migration checkpoint that separates supported AstraFlow 2.4.4 call-site changes from missing assertion context overloads.",
  htmlUrl: `/archify-hub/${id}.html`,
  specUrl: `/archify-hub/specs/${id}.archify.md`,
  sizeKb: Math.round(htmlBytes / 1024 * 10) / 10,
  verified: true,
  checkSummary: {
    qualityProfile: "showcase",
    nodeCount: null,
    edgeCount: null,
    sectionCount: 4
  }
});

manifest.generatedAt = new Date().toISOString();
manifest.totalArtifacts = manifest.items.length;
manifest.pillars = Object.fromEntries(
  [...new Set([...Object.keys(manifest.pillars), ...manifest.items.map(item => item.pillar)])]
    .map(pillar => [pillar, manifest.items.filter(item => item.pillar === pillar).length])
);
manifest.allPassedVerification = manifest.items.every(item => item.verified === true);

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
process.stdout.write(JSON.stringify({ htmlPath, specPath, totalArtifacts: manifest.totalArtifacts, pillars: manifest.pillars, allPassedVerification: manifest.allPassedVerification }, null, 2) + "\n");
