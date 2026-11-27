import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflows = await Promise.all([
  readFile('.github/workflows/meta-ci.yml', 'utf8'),
  readFile('.github/workflows/secret-scan.yml', 'utf8'),
]);
const scannerConfig = await readFile('.gitleaks.toml', 'utf8');
const codeowners = await readFile('.github/CODEOWNERS', 'utf8');

test('workflows that inspect repository content do not persist checkout credentials', () => {
  for (const workflow of workflows) {
    const checkoutSteps = workflow
      .split(/\n\s*- name:/)
      .filter((step) => /uses:\s*actions\/checkout@/.test(step));

    assert.ok(checkoutSteps.length > 0, 'expected checkout steps to be present');
    for (const step of checkoutSteps) {
      assert.match(step, /persist-credentials:\s*false/);
    }
  }
});

test('secret scanner pins and verifies the official Gitleaks release archive', () => {
  assert.match(workflows[1], /GITLEAKS_VERSION="8\.30\.1"/);
  assert.match(
    workflows[1],
    /GITLEAKS_SHA256="551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"/,
  );
  assert.match(workflows[1], /curl --fail --silent --show-error --location/);
  assert.match(workflows[1], /sha256sum --check --status/);
  assert.doesNotMatch(workflows[1], /curl[^\n]*\|\s*tar/);
});

test('scanner policy does not suppress every JWT, docs/agents trees, or GitHub workflow files', () => {
  assert.match(scannerConfig, /\[extend\]\s+useDefault\s*=\s*true/);
  assert.match(scannerConfig, /id\s*=\s*"scripe-personal-access-token"/);
  assert.match(scannerConfig, /\[\[rules\.allowlists\]\]/);
  // Gitleaks compiles regexes with Go RE2, which forbids PCRE lookarounds (?=, ?!, ?<=, ?<!).
  assert.doesNotMatch(scannerConfig, /\(\?(?:=|!|<=|<!)/);
  assert.doesNotMatch(scannerConfig, /eyJhbGciOiJIUzI1Ni\.\*/);
  assert.doesNotMatch(scannerConfig, /\\\.github\/\.\*/);
  assert.doesNotMatch(scannerConfig, /'''docs\/\.\*'''/);
  assert.doesNotMatch(scannerConfig, /'''\\\.agents\/\.\*'''/);
  assert.match(codeowners, /^\/\.gitleaks\.toml\s+@SCRIPE-org\/devops-team$/m);
  assert.match(codeowners, /^\/\.gitleaksignore\s+@SCRIPE-org\/devops-team$/m);
});
