import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile('.github/workflows/pr-lint.yml', 'utf8');

test('PR title validation pins its action and grants only read access', () => {
  assert.match(workflow, /pull_request:/);
  assert.match(
    workflow,
    /uses:\s*amannn\/action-semantic-pull-request@[0-9a-f]{40}\s+# v6\.\d+\.\d+/,
  );
  assert.match(workflow, /permissions:\s*\n\s+pull-requests: read\s*\n/);
  assert.doesNotMatch(workflow, /(?:contents|statuses|checks|issues|pull-requests):\s*write/);
});
