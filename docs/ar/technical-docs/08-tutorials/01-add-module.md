# إضافة وحدة للواجهة الأمامية

دليل خطوة بخطوة لإنشاء وحدة أمامية جديدة باتباع نمط SOLID View/ViewModel.

يرشدك هذا الدليل خلال إنشاء وحدة واجهة أمامية متكاملة من الصفر.

## المتطلبات الأساسية

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## الدليل التفصيلي

### Step 1: 1. إنشاء هيكل الوحدة

إعداد دليل الوحدة القياسي مع طبقات النطاق، البيانات، والعرض.

### Step 2: 2. تعريف كيان النطاق

إنشاء مخطط Zod للكيان الخاص بك مع قواعد التحقق.

### Step 3: 3. إنشاء المستودع (Repository)

تنفيذ طبقة البيانات مع استدعاءات الـ API وتعيين الاستجابات.

### Step 4: 4. إعداد حاوية DI

تسجيل المستودع في حاوية حقن التبعيات الخاصة بالوحدة.

### Step 5: 5. بناء الـ ViewModel

إنشاء الـ ViewModel الرئيسي الذي ينسق عمليات CRUD باستخدام useCrudViewModel.

### Step 6: 6. إنشاء المشهد (View)

بناء مكون واجهة المستخدم النقي الذي يستهلك الـ ViewModel.

### Step 7: 7. إضافة المسار والتنقل

إنشاء صفحة الموصل لـ Next.js وإضافة إدخالات التنقل.

## هيكل الوحدة

<!-- Module Directory Structure -->
```text
src/modules/inventory/
├── di.ts                        # Module DI container
├── index.ts                     # Public exports
└── src/
    ├── domain/
    │   ├── entities/
    │   │   └── Product.ts       # Zod schema
    │   └── interfaces/
    │       └── IProductRepository.ts
    │
    ├── data/
    │   ├── models/
    │   │   └── ProductModel.ts  # API DTO
    │   ├── mappers/
    │   │   └── ProductMapper.ts # DTO ↔ Entity
    │   └── repositories/
    │       └── ProductRepository.ts
    │
    └── presentation/
        ├── viewmodels/
        │   ├── useProductListViewModel.ts    # Orchestrator
        │   ├── useProductStatsViewModel.ts   # Stats section
        │   └── useProductFilterViewModel.ts  # Filter section
        ├── views/
        │   └── ProductListView.tsx           # Pure UI
        └── components/
            ├── ProductStats.tsx
            └── ProductFilters.tsx
```

## كيان النطاق

<!-- domain/entities/Product.ts -->
```typescript
import { z } from 'zod';

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  sku: z.string(),
  price: z.number().positive(),
  quantity: z.number().int().min(0),
  category: z.string(),
  isActive: z.boolean(),
  tenantId: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
});

export type Product = z.infer<typeof ProductSchema>;

export const CreateProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  price: z.number().positive("Price must be positive"),
  quantity: z.number().int().min(0),
  category: z.string(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
```

## المستودع

#### Interface

<!-- domain/interfaces/IProductRepository.ts -->
```typescript
import { Result } from '@core/common/Result';

export interface IProductRepository {
  getAll(params: PaginationParams): Promise<Result<PaginatedResult<Product>>>;
  getById(id: string): Promise<Result<Product>>;
  create(data: CreateProductInput): Promise<Result<Product>>;
  update(id: string, data: UpdateProductInput): Promise<Result<Product>>;
  delete(id: string): Promise<Result<void>>;
}
```

#### Implementation

<!-- data/repositories/ProductRepository.ts -->
```typescript
import { IApiService } from '@core/network';
import { ProductMapper } from '../mappers/ProductMapper';

export class ProductRepository implements IProductRepository {
  constructor(private api: IApiService) {}

  async getAll(params: PaginationParams) {
    const response = await this.api.get<PaginatedDto<ProductModel>>(
      '/api/v1/products', { params }
    );
    return Result.ok({
      items: response.data.items.map(ProductMapper.toDomain),
      totalCount: response.data.totalCount,
      page: response.data.page,
      pageSize: response.data.pageSize,
    });
  }

  async create(data: CreateProductInput) {
    const response = await this.api.post<ProductModel>(
      '/api/v1/products', data
    );
    return Result.ok(ProductMapper.toDomain(response.data));
  }
}
```

## حاوية DI

<!-- di.ts — Module DI Container -->
```typescript
import { coreContainer } from '@core/di';
import { ProductRepository } from './src/data/repositories/ProductRepository';

export const container = {
  productRepository: new ProductRepository(coreContainer.apiService),
};
```

## الـ ViewModel

<!-- useProductListViewModel.ts — Orchestrator -->
```typescript
'use client';
import { useCrudViewModel } from '@core/crud';
import { container } from '../../../di';

export function useProductListViewModel() {
  const repo = container.productRepository;

  const table = useCrudViewModel({
    queryKey: 'products',
    fetchFn: (params) => repo.getAll(params),
    createFn: (data) => repo.create(data),
    updateFn: (id, data) => repo.update(id, data),
    deleteFn: (id) => repo.delete(id),
    enableSelection: true,
  });

  const columns = [
    column.index('No'),
    column.text('name', t('products.name')),
    column.text('sku', t('products.sku')),
    column.text('price', t('products.price')),
    column.status('isActive', t('status'), statusMap),
  ];

  return { table, columns };
}
```

## مكون العرض (View)

<!-- views/ProductListView.tsx — Pure UI (~20 lines) -->
```tsx
'use client';
import { GenericCrudView } from '@core/crud';
import { useProductListViewModel } from '../viewmodels/useProductListViewModel';

export function ProductListView() {
  const { table, columns } = useProductListViewModel();

  return (
    <GenericCrudView
      crud={table}
      columns={columns}
      title={t('products.title')}
      createButtonLabel={t('products.create')}
    />
  );
}
```

## المسار والتنقل

<!-- src/app/(modules)/inventory/page.tsx — Server Connector -->
```tsx
import { Metadata } from 'next';
import { ProductListView } from '@modules/inventory';

export const metadata: Metadata = {
  title: 'Inventory | NEXORA',
  description: 'Manage products and inventory',
};

export default function InventoryPage() {
  return <ProductListView />;
}
```

> [!TIP]
> قبل الإرسال، تحقق: الوحدة تتبع نمط SOLID، المشهد أقل من 60 سطرًا، لا توجد واردات عبر الوحدات، تمت إضافة الترجمات للقواميس، وتمت إضافة مدخل القائمة.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام CRUD](../../technical-docs/06-frontend)
- [إضافة وحدة للواجهة الخلفية](../../technical-docs/08-tutorials)

