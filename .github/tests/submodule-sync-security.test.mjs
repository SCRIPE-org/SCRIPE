import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile('.github/workflows/submodule-sync.yml', 'utf8');

test('submodule sync uses read-only built-in token permissions', () => {
  assert.doesNotMatch(workflow, /workflow_dispatch:/);
  assert.match(workflow, /permissions:\s*\n\s+contents: read\s*\n(?!\s+pull-requests:)/);
  assert.doesNotMatch(workflow, /pull-requests:\s*write|contents:\s*write/);
  assert.match(workflow, /persist-credentials:\s*false/);
  assert.match(workflow, /SUBMODULE_TOKEN:\s*\$\{\{ secrets\.SUBMODULE_TOKEN \}\}/);
  assert.match(workflow, /GIT_ASKPASS_REQUIRE=force/);
  assert.match(workflow, /umask 077[\s\S]*mktemp "\$RUNNER_TEMP\/submodule-sync-askpass\.XXXXXX"/);
  assert.match(workflow, /trap 'rm -f -- "\$askpass"' EXIT/);
  assert.match(workflow, /\*Username\\ for\\ \\'https:\/\/github\.com\\'\*/);
  assert.match(workflow, /\*Username\\ for\\ \\'https:\/\/github\.com\//);
  assert.match(workflow, /\*Password\\ for\\ \\'https:\/\/x-access-token@github\.com\\'\*/);
  assert.match(workflow, /\*Password\\ for\\ \\'https:\/\/x-access-token@github\.com\//);
  assert.match(workflow, /git ls-remote -- "\$url" "refs\/heads\/\$branch"/);
});

test('submodule sync validates the complete fixed remote and branch allowlist before Git network access', () => {
  const allowlistStart = workflow.indexOf('declare -A allowed_urls=');
  const pathValidation = workflow.indexOf('case "$sub" in');
  const networkAccess = workflow.indexOf('git ls-remote --');
  const firstDynamicKey = Math.min(
    workflow.indexOf('allowed_urls[$sub]'),
    workflow.indexOf('seen_paths[$sub]'),
  );
  assert.notEqual(allowlistStart, -1);
  assert.notEqual(pathValidation, -1);
  assert.notEqual(firstDynamicKey, -1);
  assert.notEqual(networkAccess, -1);
  assert.ok(allowlistStart < networkAccess);
  assert.ok(pathValidation < firstDynamicKey);
  assert.match(workflow, /\[SCRIPE-Backend\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Backend\.git"/);
  assert.match(workflow, /\[SCRIPE-Frontend\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Frontend\.git"/);
  assert.match(workflow, /\[SCRIPE-Dev-Tools\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Dev-Tools\.git"/);
  assert.match(workflow, /\[SCRIPE-Website\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Website\.git"/);
  assert.match(workflow, /\[SCRIPE-Coach-App\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Coach-App\.git"/);
  assert.match(workflow, /\[SCRIPE-Docs-Portal\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Docs-Portal\.git"/);
  assert.match(workflow, /case "\$sub" in[\s\S]*SCRIPE-Docs-Portal\) ;;[\s\S]*allowed_urls\[\$sub\]/);
  assert.match(workflow, /\[ "\$url" != "\$\{allowed_urls\[\$sub\]\}" \] \|\| \[ "\$branch" != "main" \]/);
  assert.match(workflow, /git ls-remote -- "\$url" "refs\/heads\/\$branch"/);
});
