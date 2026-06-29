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

<!-- src/modules/inventory/directory.structure.txt -->
```plaintext
src/modules/inventory/
├── di.ts                        # Module DI container (wires all sub-modules)
├── index.ts                     # Public exports
└── products/                    # Products sub-module
    ├── index.ts                 # Sub-module barrel
    ├── locales/                 # Sub-module-owned translations
    │   ├── products.en.ts
    │   ├── products.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/
        │   │   └── Product.ts   # Zod schema/Entity
        │   └── interfaces/
        │       └── IProductRepository.ts
        ├── data/
        │   ├── models/
        │   │   └── ProductModel.ts  # API DTO
        │   ├── mappers/
        │   │   └── ProductMapper.ts # DTO ↔ Entity
        │   └── repositories/
        │       └── ProductRepository.ts
        └── presentation/
            ├── viewmodels/
            │   └── useProductListViewModel.ts # Hook
            ├── views/
            │   └── ProductListView.tsx        # Pure UI view
            └── components/
                └── ProductStats.tsx
```

## كيان النطاق

<!-- products/src/domain/entities/Product.ts -->
```typescript
import { z } from 'zod';

/**
 * Exported constant defining parameters and fields for product schema configurations.
 */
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

/**
 * Exported type defining parameters and fields for product configurations.
 */
export type Product = z.infer<typeof ProductSchema>;

/**
 * Exported constant defining parameters and fields for create product schema configurations.
 */
export const CreateProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  price: z.number().positive("Price must be positive"),
  quantity: z.number().int().min(0),
  category: z.string(),
});

/**
 * Exported type defining parameters and fields for create product input configurations.
 */
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
```

## المستودع

#### Interface

<!-- products/src/domain/interfaces/IProductRepository.ts -->
```typescript
import { Result } from '@core/common/Result';

/**
 * Repository layer implementing client request queries for i product.
 * Calls base API service routines and resolves DTO objects mapping to domain entities.
 */
export interface IProductRepository {
  getAll(params: PaginationParams): Promise<Result<PaginatedResult<Product>>>;
  getById(id: string): Promise<Result<Product>>;
  create(data: CreateProductInput): Promise<Result<Product>>;
  update(id: string, data: UpdateProductInput): Promise<Result<Product>>;
  delete(id: string): Promise<Result<void>>;
}
```

#### Implementation

<!-- products/src/data/repositories/ProductRepository.ts -->
```typescript
import { IApiService } from '@core/network';
import { ProductMapper } from '../mappers/ProductMapper';

/**
 * Repository layer implementing client request queries for product.
 * Calls base API service routines and resolves DTO objects mapping to domain entities.
 */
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
import { getModuleApiService } from '@core/services/api-factory';
import { ProductRepository } from './products/src/data/repositories/ProductRepository';
import type { IProductRepository } from './products/src/domain/interfaces/IProductRepository';

interface InventoryContainer {
  productRepository: IProductRepository;
}

let _instance: InventoryContainer | null = null;

function createContainer(): InventoryContainer {
  if (typeof window === 'undefined') {
    const dummyProxy = new Proxy({} as any, {
      get() { return () => Promise.resolve({}); }
    });
    return { productRepository: dummyProxy };
  }
  const apiService = getModuleApiService('INVENTORY');
  return {
    productRepository: new ProductRepository(apiService)
  };
}

export const container: InventoryContainer = new Proxy({} as InventoryContainer, {
  get(_target, prop: keyof InventoryContainer) {
    if (!_instance) {
      _instance = createContainer();
    }
    return _instance[prop];
  }
});
```

## الـ ViewModel

<!-- products/src/presentation/viewmodels/useProductListViewModel.ts — Orchestrator -->
```typescript
'use client';
import { useCrudViewModel } from '@core/crud';
import { container } from '../../../../di';

/**
 * React hook/ViewModel orchestrating state and data flows for product list view model.
 * Handles active states updates, form fields validations, and browser navigation controllers.
 */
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

<!-- products/src/presentation/views/ProductListView.tsx — Pure UI (~20 lines) -->
```tsx
'use client';
import { GenericCrudView } from '@core/crud';
import { useProductListViewModel } from '../viewmodels/useProductListViewModel';

/**
 * Presentation UI component rendering the product list view.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*). Coordinates text fields, submit indicators, and validation warning messages.
 */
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
  title: 'Inventory | SCRIPE',
  description: 'Manage products and inventory',
};

export default function InventoryPage() {
  return <ProductListView />;
}
```

> [!TIP]
> قبل الإرسال، تحقق: الوحدة تتبع نمط SOLID، المشهد أقل من 200 سطرًا، لا توجد واردات عبر الوحدات، تمت إضافة الترجمات للقواميس، وتمت إضافة مدخل القائمة.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام CRUD](../../technical-docs/06-frontend)
- [إضافة وحدة للواجهة الخلفية](../../technical-docs/08-tutorials)

