import fs from "node:fs";
import path from "node:path";
import { prepareExplainer } from "../../.agents/skills/archify/explainer/prepare.mjs";
import { renderExplainer } from "../../.agents/skills/archify/explainer/render.mjs";

const inputPath = path.resolve(process.argv[2]);
const outputPath = path.resolve(process.argv[3]);
const sourceText = fs.readFileSync(inputPath, "utf8");
const bundle = await prepareExplainer(sourceText, {
  inputPath,
  repoRoot: process.cwd(),
  quality: "showcase",
  writingMode: "warn",
});
const html = renderExplainer(bundle.document, {
  ...bundle,
  preparedBundle: bundle,
  pageDirectory: path.dirname(outputPath),
});

fs.writeFileSync(outputPath, html, { flag: "wx" });
process.stdout.write(`Rendered ${outputPath} (${Buffer.byteLength(html)} bytes).\n`);
