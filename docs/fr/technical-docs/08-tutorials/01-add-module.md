# Ajouter un Module Frontend

Guide étape par étape pour créer un nouveau module frontend suivant le modèle SOLID View/ViewModel.

Ce tutoriel vous accompagne dans la création d'un module complet en assurant une qualité conforme aux architectures de la plateforme.

## Prérequis

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## Guide Étape par Étape

### Step 1: 1. Créer la Structure du Module

Préparez les répertoires standards avec les couches Domaine, Données et Présentation.

### Step 2: 2. Définir l'Entité de Domaine

Créez un schéma Zod couplé avec le typage statique TypeScript de votre entité.

### Step 3: 3. Créer le Référentiel (Repository)

Implémentez la couche d'appel réseau et interceptez les données API via TanStack.

### Step 4: 4. Configurer le Conteneur DI

Enregistrez votre référentiel au sein de l'injection de dépendances React.

### Step 5: 5. Construire le ViewModel

Construisez le chef d'orchestre principal des opérations CRUD en appelant useCrudViewModel.

### Step 6: 6. Créer la Vue (View)

Construisez le composant visuel de pure interface utilisateur consommant le ViewModel (moins de 60 lignes de code).

### Step 7: 7. Ajouter la Route et la Navigation

Déclarez la page connectrice (page.tsx) de Next.js pour brancher le visuel à l'arborescence URL.

## Structure du Module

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

## Entité du Domaine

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

## Couche Référentiel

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

## Conteneur DI

<!-- di.ts — Module DI Container -->
```typescript
import { coreContainer } from '@core/di';
import { ProductRepository } from './src/data/repositories/ProductRepository';

export const container = {
  productRepository: new ProductRepository(coreContainer.apiService),
};
```

## Modèle de Vue (ViewModel)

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

## Composant de la Vue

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

## Routage et Navigation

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
> Avant la soumission du code (Pull Request), vérifiez la règle des 60 lignes et l'absence totale d'importations interdites inter-modules.

---

## See Also

- [Architecture du Frontend](../../technical-docs/02-architecture)
- [Système CRUD](../../technical-docs/06-frontend)
- [Ajouter un Module Backend](../../technical-docs/08-tutorials)

