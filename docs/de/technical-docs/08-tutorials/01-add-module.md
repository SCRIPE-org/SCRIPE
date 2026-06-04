# Frontend-Modul hinzufügen

Schritt-für-Schritt-Anleitung zur Erstellung eines Moduls nach dem SOLID-Muster.

Erstellen Sie ein Modul mit ViewModels, Zod-Schemas und DI.

## Voraussetzungen

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## Schritt-für-Schritt

### Step 1: 1. Struktur erstellen

Richten Sie das Verzeichnis ein.

### Step 2: 2. Entität definieren

Zod-Schema und TypeScript-Typ.

### Step 3: 3. Repository erstellen

API-Anrufe und Mapper.

### Step 4: 4. DI-Container

Das Repository im Frontend-DI registrieren.

### Step 5: 5. ViewModel bauen

useCrudViewModel konfigurieren.

### Step 6: 6. View erstellen

UI-Komponente (max. ~60 Zeilen).

### Step 7: 7. Route hinzufügen

Next.js page.tsx Connector.

## Modulstruktur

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

## Domain Entität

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

## Repository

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

## DI Container

<!-- di.ts — Module DI Container -->
```typescript
import { coreContainer } from '@core/di';
import { ProductRepository } from './src/data/repositories/ProductRepository';

export const container = {
  productRepository: new ProductRepository(coreContainer.apiService),
};
```

## ViewModel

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

## View Komponente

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

## Routen & Navigation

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
> Checkliste für den PR: SOLID beachtet, keine Cross-Importe, Übersetzungen hinzugefügt.

---

## See Also

- [Frontend-Architektur](../../technical-docs/02-architecture)
- [CRUD-System](../../technical-docs/06-frontend)
- [Backend-Modul hinzufügen](../../technical-docs/08-tutorials)

