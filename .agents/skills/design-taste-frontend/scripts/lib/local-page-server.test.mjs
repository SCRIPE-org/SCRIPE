import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  createLocalPageServer,
  LOCAL_PAGE_CONTENT_SECURITY_POLICY,
} from './local-page-server.mjs';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

async function withServer(allowNetwork, run) {
  const root = mkdtempSync(join(tmpdir(), 'taste-local-page-'));
  const server = createLocalPageServer(root, MIME, { allowNetwork });
  try {
    mkdirSync(join(root, 'assets'));
    writeFileSync(join(root, 'index.html'), '<!doctype html><script src="/assets/page.js"></script>');
    writeFileSync(join(root, 'assets', 'page.js'), 'window.loaded = true;');
    writeFileSync(join(root, '.env'), 'DUMMY_SECRET=do-not-expose');
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve) => server.close(() => resolve()));
    rmSync(root, { recursive: true, force: true });
  }
}

test('local page responses block outbound resource channels and private paths by default', async () => {
  await withServer(false, async (origin) => {
    const page = await fetch(`${origin}/index.html`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('content-security-policy'), LOCAL_PAGE_CONTENT_SECURITY_POLICY);
    assert.match(page.headers.get('content-security-policy'), /connect-src 'self'/);
    assert.match(page.headers.get('content-security-policy'), /sandbox allow-scripts(?:;|$)/);
    assert.doesNotMatch(page.headers.get('content-security-policy'), /allow-same-origin/);

    const asset = await fetch(`${origin}/assets/page.js`);
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get('content-security-policy'), LOCAL_PAGE_CONTENT_SECURITY_POLICY);

    const secret = await fetch(`${origin}/.env`);
    assert.equal(secret.status, 404);
    assert.doesNotMatch(await secret.text(), /DUMMY_SECRET/);

    const encodedSecret = await fetch(`${origin}/%2eenv`);
    assert.equal(encodedSecret.status, 404);
  });
});

test('external resource loading requires an explicit local-page opt-in', async () => {
  await withServer(true, async (origin) => {
    const page = await fetch(`${origin}/index.html`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('content-security-policy'), null);
  });
});
