# 新增前端业务模块

基于 SOLID View/ViewModel 模式向工程内挂载前端模块的详尽步骤。

本教程指导您从零搭建一个业务功能完备的前端微模块，并将其完美拼接到整体平台中。

## 前置条件

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## 实战步骤

### Step 1: 1. 组建物理目录

分离领域层 (Domain)、数据层 (Data) 与展示层 (Presentation)。

### Step 2: 2. 定义数据模型

起草强类型声明和 Zod 验证规则。

### Step 3: 3. 创建仓储 (Repository)

编写网络请求获取逻辑及 TanStack 更新。

### Step 4: 4. 映射依赖注入

在前端 DI 提供者中注册仓储接口。

### Step 5: 5. 构建 ViewModel 引擎

将获取、分页、编辑逻辑统合在核心的 Hook 中。

### Step 6: 6. 绘制纯净视图 (View)

创建轻量化的 UI 画布，不夹杂任何逻辑 (保持约 60 行以内)。

### Step 7: 7. 建立路由与导览

编写 page.tsx 使其能被 URL 解析并编入平台侧边栏。

## 标准目录拓扑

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

## 模型声明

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

## 接口仓储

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

## 控制反转容器

<!-- di.ts — Module DI Container -->
```typescript
import { coreContainer } from '@core/di';
import { ProductRepository } from './src/data/repositories/ProductRepository';

export const container = {
  productRepository: new ProductRepository(coreContainer.apiService),
};
```

## ViewModel 控制器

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

## 视图展现层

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

## 路由配置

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
> 在提交 PR 前务必检查：禁止私自跨模块 Import、保证语言包补充、检查视图代码量是否符合 SOLID 标准。

---

## See Also

- [前端架构](../../technical-docs/02-architecture)
- [CRUD 系统](../../technical-docs/06-frontend)
- [新增后端服务模块](../../technical-docs/08-tutorials)

