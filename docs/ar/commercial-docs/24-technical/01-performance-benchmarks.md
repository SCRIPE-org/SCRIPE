# معايير الأداء (Performance Benchmarks)

مقاييس أداء شفافة من العالم الحقيقي، واستراتيجيات التحسين، وقدرات التوسع الأفقي.

SCRIPE ليست قابلة للتوسع فحسب؛ إنها سريعة بشكل انفجاري. من خلال الاستفادة من أحدث تحسينات الأداء في .NET 10 والتخزين المؤقت الموزع القوي، تتعامل المنصة مع أحمال متزامنة ضخمة بكفاءة على مستوى الأجهزة المادية.

## سرعة واجهة برمجة التطبيقات المستدامة

تعطي البنية المعمارية لدينا الأولوية للسرعة دون التضحية بالتجريد. يتم قياس أداء كل طبقة من طبقات واجهة برمجة التطبيقات بدقة لضمان الحد الأدنى من التخصيص (Allocation) والحد الأقصى للإنتاجية.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## تخزين مؤقت هجومي متعدد المستويات

نحن لا نستعلم عن قاعدة البيانات إلا إذا كان ذلك مطلوباً قانونياً (برمجياً). تطبق SCRIPE استراتيجية تخزين مؤقت (Caching) متطورة ومتعددة المستويات. تعترض الذاكرة المؤقتة (L1) قصيرة العمر الطلبات المتزامنة المتطابقة، بينما يوفر التخزين المؤقت الموزع (L2 Redis) إنتاجية قراءة هائلة عبر العقد (Nodes).

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## تحسين Entity Framework

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## محرك عرض Vite + TanStack Router

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## توسع أفقي لا نهائي

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> ملاحظة أداء: تضمن ملفات Dockerfiles متعددة المراحل المضمنة الحصول على أصغر بصمات للحاويات، مما يسمح لمجموعات المثيلات (Instances) بالتوسع التلقائي في أجزاء من الثانية.

---

## See Also

- [حيادية قاعدة البيانات](../../commercial-docs/24-technical)
- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/24-technical)

