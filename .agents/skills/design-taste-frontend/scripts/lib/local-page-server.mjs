import { createReadStream, createServer, lstatSync, realpathSync } from 'node:fs';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const MAX_ASSET_BYTES = 50 * 1024 * 1024;

// Local HTML can contain untrusted scripts. Keep its default resource policy local-only and
// sandbox its document. A caller that trusts the page may opt in to network loading explicitly.
export const LOCAL_PAGE_CONTENT_SECURITY_POLICY = [
  "default-src 'self' data: blob:",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline' blob:",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-src 'self' blob:",
  "form-action 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  'sandbox allow-scripts',
].join('; ');

function isWithinRoot(root, candidate) {
  const pathFromRoot = relative(root, candidate);
  return pathFromRoot === '' ||
    (!pathFromRoot.startsWith(`..${sep}`) && pathFromRoot !== '..' && !isAbsolute(pathFromRoot));
}

function resolveSafeRequest(root, requestPath) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(requestPath);
  } catch {
    return null;
  }

  if (decodedPath.includes('\\') || decodedPath.includes('\0')) return null;
  const segments = decodedPath.split('/').filter(Boolean);
  if (segments.some((segment) => segment === '.' || segment === '..' || segment.startsWith('.') || segment.includes(':'))) {
    return null;
  }

  const candidate = resolve(root, `.${decodedPath}`);
  if (!isWithinRoot(root, candidate)) return null;

  const relativePath = relative(root, candidate);
  let current = root;
  for (const segment of relativePath.split(sep).filter(Boolean)) {
    current = join(current, segment);
    let info;
    try {
      info = lstatSync(current);
    } catch {
      return null;
    }
    if (info.isSymbolicLink()) return null;
  }

  let resolvedPath;
  try {
    resolvedPath = realpathSync(candidate);
  } catch {
    return null;
  }
  return isWithinRoot(root, resolvedPath) ? resolvedPath : null;
}

export function createLocalPageServer(rootPath, mimeTypes, { allowNetwork = false } = {}) {
  const root = realpathSync(rootPath);

  return createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end();
    }

    try {
      const requestUrl = new URL(request.url, 'http://127.0.0.1');
      let filePath = resolveSafeRequest(root, requestUrl.pathname);
      if (!filePath) {
        response.writeHead(404, { 'Cache-Control': 'no-store' });
        return response.end('not found');
      }

      let info = lstatSync(filePath);
      if (info.isDirectory()) {
        filePath = resolveSafeRequest(root, `${requestUrl.pathname.replace(/\/$/, '')}/index.html`);
        if (!filePath) {
          response.writeHead(404, { 'Cache-Control': 'no-store' });
          return response.end('not found');
        }
        info = lstatSync(filePath);
      }

      if (!info.isFile()) {
        response.writeHead(404, { 'Cache-Control': 'no-store' });
        return response.end('not found');
      }
      if (info.size > MAX_ASSET_BYTES) {
        response.writeHead(413, { 'Cache-Control': 'no-store' });
        return response.end('asset too large');
      }

      const headers = {
        'Content-Type': mimeTypes[extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Content-Length': info.size,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      };
      if (!allowNetwork) headers['Content-Security-Policy'] = LOCAL_PAGE_CONTENT_SECURITY_POLICY;
      response.writeHead(200, headers);
      if (request.method === 'HEAD') return response.end();
      createReadStream(filePath).pipe(response);
    } catch {
      response.writeHead(404, { 'Cache-Control': 'no-store' });
      response.end('not found');
    }
  });
}
