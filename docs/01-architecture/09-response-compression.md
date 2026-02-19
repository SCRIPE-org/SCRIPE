# Response Compression

> **Source**: `Program.cs` Lines 104-126
> **Depth**: Compression strategy, provider configuration, and MIME type targeting.

---

## Compression Strategy

NEXORA uses a dual-provider compression strategy:

```mermaid
graph LR
    REQ[Client Request<br/>Accept-Encoding: br, gzip] --> CHECK{Client supports<br/>Brotli?}
    CHECK -->|Yes| BR[Brotli<br/>CompressionLevel.Optimal]
    CHECK -->|No| GZ[Gzip<br/>CompressionLevel.SmallestSize]
```

| Provider | Priority | Level | Use Case |
|----------|----------|-------|----------|
| **Brotli** | Primary | `Optimal` | Modern browsers (Chrome, Firefox, Edge) |
| **Gzip** | Fallback | `SmallestSize` | Older browsers, API clients |

---

## Configuration

```csharp
// Program.cs Lines 104-126
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;  // ⚠️ Security trade-off (see below)
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
    options.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(
        new[]
        {
            "application/json",
            "text/plain",
            "text/css",
            "application/javascript",
            "text/html",
        }
    );
});

builder.Services.Configure<BrotliCompressionProviderOptions>(o =>
    o.Level = CompressionLevel.Optimal
);
builder.Services.Configure<GzipCompressionProviderOptions>(o =>
    o.Level = CompressionLevel.SmallestSize
);
```

---

## MIME Types Compressed

| MIME Type | Content | Compressed |
|-----------|---------|------------|
| `application/json` | API responses | ✅ |
| `text/plain` | Plain text | ✅ |
| `text/css` | Stylesheets | ✅ |
| `application/javascript` | Scripts | ✅ |
| `text/html` | HTML pages | ✅ |
| Default types | `text/*`, etc. | ✅ |
| `image/*` | Images | ❌ (already compressed) |
| `video/*` | Videos | ❌ (already compressed) |

---

## Compression Levels Explained

### Brotli: `CompressionLevel.Optimal`
- Balance between compression ratio and CPU usage
- ~20-30% better compression than Gzip at equivalent settings
- Ideal for text-heavy API responses

### Gzip: `CompressionLevel.SmallestSize`
- Maximum compression, higher CPU usage
- Used as fallback, so maximal size reduction justifies CPU cost
- Most API clients support Gzip

---

## HTTPS Compression Security Note

> **Security Tag**: `P0.1`

`EnableForHttps = true` is a conscious trade-off:

**Risk**: BREACH/CRIME attacks can exploit compressed HTTPS responses to extract secrets
**Mitigation**: NEXORA's API responses don't contain user-controlled content mixed with secrets in the same response, making BREACH attacks impractical

---

## Pipeline Position

```
Request → ... → ResponseCompression → StaticFiles → ... → Controllers
```

Response compression runs **before** static files and response caching to ensure:
1. Static files are served compressed
2. Cached responses include compression headers
