# شرائح الوحدات للواجهة الأمامية ونمط MVVM

دليل خطوة بخطوة حول إنشاء وهيكلة ودمج الوحدات الفرعية للواجهة الأمامية باستخدام المعمارية النظيفة وأنماط MVVM.

دليل مطور شامل لبناء وحدات فرعية قوية وقابلة للصيانة في SCRIPE، مع اتباع حدود الطبقات الصارمة وتدفقات حالة MVVM.

## المتطلبات الأساسية

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## دليل التنفيذ خطوة بخطوة

### Step 1: الخطوة 1: توليد بنية المجلدات

نظم وحدتك الفرعية في مجلدات domain و data و presentation تحت المسار src/modules/{module-name}/{sub-module}/.

### Step 2: الخطوة 2: تحديد كيان النطاق والعقود

أنشئ نماذج نطاق غنية بتحديثات غير قابلة للتغيير وواجهات مستودع في طبقة النطاق.

### Step 3: الخطوة 3: تنفيذ خدمة البيانات والمستودع

قم بتنفيذ كائنات نقل البيانات وخدمات HTTP باستخدام IApiService والمحولات وتطبيقات المستودع.

### Step 4: الخطوة 4: صياغة خطاف ViewModel

استفد من useCrudViewModel مع TanStack Query لإدارة الترقيم والفرز والبحث والتحولات.

### Step 5: الخطوة 5: بناء مكونات عرض واجهة المستخدم

ابنِ الواجهات باستخدام مكونات نظام التصميم @core/ui وتجنب تماماً استخدام عناصر نماذج HTML الخام.

### Step 6: الخطوة 6: التسجيل في حاوية DI

اربط الخدمة والمستودع الجديدين في حاوية di.ts الخاصة بالوحدة باستخدام دوال الجلب البطيء.

### Step 7: الخطوة 7: تكامل صفحة مسار Vite + TanStack Router

اكشف الميزة عبر موجه التطبيقات لـ Vite + TanStack Router تحت src/app/(modules)/{route}/page.tsx مع البيانات الوصفية المناسبة.

## الخطوة 1: بنية الدليل والهيكل الهرمي للملفات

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

## الخطوة 2: كيان النطاق والعقود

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

## الخطوة 3: طبقة الخدمة والمحول والمستودع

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

## الخطوة 6: تسجيل حاوية حقن الاعتمادية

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

/**
 * Documentation for module export
 */
export const container: InventoryContainer = new Proxy({} as InventoryContainer, {
  get(_target, prop: keyof InventoryContainer) {
    if (!_instance) {
      _instance = createContainer();
    }
    return _instance[prop];
  }
});
```

## الخطوة 4: خطاف ViewModel ومنطق الحالة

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

## الخطوة 5: واجهة العرض ومكونات واجهة المستخدم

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

## الخطوة 7: ربط صفحة موجه التطبيق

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
> تأكد من كتابة أنواع جميع الملفات واجتياز الفحص الصارم وعدم وجود أي تبعيات دائرية قبل التثبيت.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام CRUD](../../technical-docs/25-frontend)
- [المعمارية النظيفة للواجهة الخلفية ونمط CQRS](../../technical-docs/27-tutorials/tut-foundations)

