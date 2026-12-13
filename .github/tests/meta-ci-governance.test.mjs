import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

const metaWorkflow = await readFile('.github/workflows/meta-ci.yml', 'utf8');

const EXPECTED_MANDATORY_FILES = [
  'AGENTS.md',
  'scripe.config.json',
  'README.md',
  'SECURITY.md',
  '.agents/rules/naming-conventions.md',
  '.agents/rules/git-branching-and-pr-workflow.md',
  'docs/adr/INDEX.md',
];

function extractWorkflowMandatoryFiles(yamlText) {
  const match = yamlText.match(/for file in ([^\r\n;]+); do/);
  assert.ok(match, 'expected Verify Core Governance Files loop in meta-ci.yml');
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function evaluateMandatoryFiles(rootDir, requiredFiles) {
  const missing = requiredFiles.filter((relPath) => !existsSync(path.join(rootDir, relPath)));
  return { ok: missing.length === 0, missing };
}

test('meta-ci.yml enforces all mandatory governance files including ADR index and naming/git rules', () => {
  const configuredFiles = extractWorkflowMandatoryFiles(metaWorkflow);
  for (const required of EXPECTED_MANDATORY_FILES) {
    assert.ok(
      configuredFiles.includes(required),
      `expected meta-ci.yml to require '${required}'`,
    );
    assert.ok(
      existsSync(required),
      `expected repository to contain mandatory governance file '${required}'`,
    );
  }
  assert.match(metaWorkflow, /if \[ ! -f "\$file" \]; then[\s\S]*?exit 1/);
});

test('mandatory governance check passes when all required files exist and fails when each newly added file is missing', () => {
  const configuredFiles = extractWorkflowMandatoryFiles(metaWorkflow);
  const tempRoot = mkdtempSync(path.join(tmpdir(), 'scripe-meta-ci-gov-'));
  try {
    for (const relPath of configuredFiles) {
      const fullPath = path.join(tempRoot, relPath);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, '# fixture\n', 'utf8');
    }

    const passResult = evaluateMandatoryFiles(tempRoot, configuredFiles);
    assert.equal(passResult.ok, true);
    assert.deepEqual(passResult.missing, []);

    for (const newlyAdded of [
      '.agents/rules/naming-conventions.md',
      '.agents/rules/git-branching-and-pr-workflow.md',
      'docs/adr/INDEX.md',
    ]) {
      const target = path.join(tempRoot, newlyAdded);
      rmSync(target);
      const failResult = evaluateMandatoryFiles(tempRoot, configuredFiles);
      assert.equal(failResult.ok, false, `expected failure when '${newlyAdded}' is missing`);
      assert.deepEqual(failResult.missing, [newlyAdded]);
      writeFileSync(target, '# restored\n', 'utf8');
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
