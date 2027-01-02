import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile('.github/workflows/submodule-sync.yml', 'utf8');
const gitmodules = await readFile('.gitmodules', 'utf8');

test('submodule sync uses read-only built-in token permissions', () => {
  assert.doesNotMatch(workflow, /workflow_dispatch:/);
  assert.match(workflow, /permissions:\s*\n\s+contents: read\s*\n(?!\s+pull-requests:)/);
  assert.doesNotMatch(workflow, /pull-requests:\s*write|contents:\s*write/);
  assert.match(workflow, /persist-credentials:\s*false/);
  assert.match(workflow, /SUBMODULE_TOKEN:\s*\$\{\{ secrets\.SUBMODULE_TOKEN \}\}/);
  const tokenFailFast = workflow.indexOf('if [ -z "${SUBMODULE_TOKEN:-}" ]; then');
  const askpassCreate = workflow.indexOf('mktemp "$RUNNER_TEMP/submodule-sync-askpass.XXXXXX"');
  const lsRemoteAccess = workflow.indexOf('git ls-remote --');
  assert.notEqual(tokenFailFast, -1);
  assert.ok(tokenFailFast < askpassCreate);
  assert.ok(tokenFailFast < lsRemoteAccess);
  assert.match(workflow, /Missing required secret: SUBMODULE_TOKEN/);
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
  const allowedBranchesStart = workflow.indexOf('declare -A allowed_branches=');
  const branchCountGuard = workflow.indexOf('[ "${#allowed_branches[@]}" -ne "${#allowed_urls[@]}" ]');
  const pathValidation = workflow.indexOf('case "$sub" in');
  const networkAccess = workflow.indexOf('git ls-remote --');
  const urlIndex = workflow.indexOf('allowed_urls[$sub]');
  const branchIndex = workflow.indexOf('allowed_branches[$sub]');
  const seenIndex = workflow.indexOf('seen_paths[$sub]');
  assert.notEqual(allowlistStart, -1);
  assert.notEqual(allowedBranchesStart, -1);
  assert.notEqual(branchCountGuard, -1);
  assert.notEqual(pathValidation, -1);
  assert.notEqual(urlIndex, -1);
  assert.notEqual(branchIndex, -1);
  assert.notEqual(seenIndex, -1);
  assert.notEqual(networkAccess, -1);
  const firstDynamicKey = Math.min(urlIndex, branchIndex, seenIndex);
  assert.ok(allowlistStart < networkAccess);
  assert.ok(allowedBranchesStart < networkAccess);
  assert.ok(branchCountGuard < networkAccess);
  assert.ok(pathValidation < firstDynamicKey);
  assert.match(workflow, /\[SCRIPE-Backend\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Backend\.git"/);
  assert.match(workflow, /\[SCRIPE-Frontend\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Frontend\.git"/);
  assert.match(workflow, /\[SCRIPE-Dev-Tools\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Dev-Tools\.git"/);
  assert.match(workflow, /\[SCRIPE-Website\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Website\.git"/);
  assert.match(workflow, /\[SCRIPE-Coach-App\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Coach-App\.git"/);
  assert.match(workflow, /\[SCRIPE-Docs-Portal\]="https:\/\/github\.com\/SCRIPE-org\/SCRIPE-Docs-Portal\.git"/);
  const expectedBranches = {
    'SCRIPE-Backend': 'development',
    'SCRIPE-Frontend': 'development',
    'SCRIPE-Dev-Tools': 'development',
    'SCRIPE-Website': 'main',
    'SCRIPE-Coach-App': 'main',
    'SCRIPE-Docs-Portal': 'development',
  };
  for (const [repo, branch] of Object.entries(expectedBranches)) {
    assert.match(workflow, new RegExp(`\\[${repo}\\]="${branch}"`));
    assert.match(gitmodules, new RegExp(`\\[submodule "${repo}"\\][^\\[]*?\\bbranch\\s*=\\s*${branch}\\b`));
  }
  assert.match(workflow, /case "\$sub" in[\s\S]*SCRIPE-Docs-Portal\) ;;[\s\S]*allowed_urls\[\$sub\]/);
  assert.match(workflow, /\[ "\$url" != "\$\{allowed_urls\[\$sub\]\}" \] \|\| \[ "\$branch" != "\$\{allowed_branches\[\$sub\]\}" \]/);
  assert.match(workflow, /git ls-remote -- "\$url" "refs\/heads\/\$branch"/);
});
