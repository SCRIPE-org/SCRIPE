import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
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

function extractVerifyGovernanceBashScript(yamlText) {
  const stepMatch = yamlText.match(
    /- name:\s*Verify Core Governance Files\r?\n\s*shell:\s*bash\r?\n\s*run:\s*\|\r?\n((?:[ \t]{10}.*\r?\n?)*)/
  );
  assert.ok(stepMatch, 'expected Verify Core Governance Files Bash step in meta-ci.yml');
  const script = stepMatch[1]
    .replace(/\r?\n$/, '')
    .split(/\r?\n/)
    .map((line) => (line.startsWith('          ') ? line.slice(10) : line.trimStart()))
    .join('\n');
  assert.ok(script.trim().length > 0, 'extracted Bash script block must not be empty');
  return script;
}

function extractWorkflowMandatoryFiles(script) {
  const match = script.match(/for file in ([^\r\n;]+); do/);
  assert.ok(match, 'expected mandatory file loop inside Verify Core Governance Files script');
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function resolveBashExecutable() {
  const candidates =
    process.platform === 'win32'
      ? ['C:\\Program Files\\Git\\bin\\bash.exe', 'C:\\Program Files\\Git\\usr\\bin\\bash.exe', 'bash']
      : ['bash'];
  for (const candidate of candidates) {
    if (candidate.includes('\\') && !existsSync(candidate)) continue;
    const probe = spawnSync(candidate, ['-c', 'exit 0'], { encoding: 'utf8' });
    if (!probe.error && probe.status === 0) return candidate;
  }
  throw new Error('Could not locate a working bash executable to run workflow governance checks.');
}

const BASH_BIN = resolveBashExecutable();

function runGovernanceScript(script, cwd) {
  return spawnSync(BASH_BIN, ['-e', '-c', script], {
    cwd,
    encoding: 'utf8',
  });
}

test('meta-ci.yml enforces all mandatory governance files including ADR index and naming/git rules', () => {
  const script = extractVerifyGovernanceBashScript(metaWorkflow);
  const configuredFiles = extractWorkflowMandatoryFiles(script);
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
});

test('Verify Core Governance Files Bash script passes for complete regular files and fails on missing files or directory substitutes', () => {
  const script = extractVerifyGovernanceBashScript(metaWorkflow);
  const configuredFiles = extractWorkflowMandatoryFiles(script);
  const tempRoot = mkdtempSync(path.join(process.cwd(), '.tmp-meta-ci-gov-'));
  try {
    for (const relPath of configuredFiles) {
      const fullPath = path.join(tempRoot, relPath);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, '# fixture\n', 'utf8');
    }

    const passRun = runGovernanceScript(script, tempRoot);
    assert.equal(passRun.status, 0, `expected Bash step to pass, stderr: ${passRun.stderr}`);

    for (const newlyAdded of [
      '.agents/rules/naming-conventions.md',
      '.agents/rules/git-branching-and-pr-workflow.md',
      'docs/adr/INDEX.md',
    ]) {
      const target = path.join(tempRoot, newlyAdded);
      rmSync(target);
      const missingRun = runGovernanceScript(script, tempRoot);
      assert.notEqual(
        missingRun.status,
        0,
        `expected Bash step to fail when '${newlyAdded}' is missing`,
      );
      assert.match(missingRun.stdout + missingRun.stderr, new RegExp(newlyAdded.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

      // Verify the workflow's -f regular-file predicate rejects a directory at the same path
      mkdirSync(target, { recursive: true });
      const dirRun = runGovernanceScript(script, tempRoot);
      assert.notEqual(
        dirRun.status,
        0,
        `expected Bash step to fail when '${newlyAdded}' is a directory instead of a regular file`,
      );
      rmSync(target, { recursive: true, force: true });
      writeFileSync(target, '# restored\n', 'utf8');
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
