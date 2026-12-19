# Слайсы фронтенд-модулей и MVVM

Пошаговый мастер-класс по генерации, структурированию и интеграции фронтенд-подмодулей с использованием Clean Architecture и паттернов MVVM.

Полное руководство разработчика по созданию надежных, поддерживаемых фронтенд-подмодулей в SCRIPE с соблюдением строгих границ слоев.

## Требования

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## Пошаговое руководство по реализации

### Step 1: Шаг 1: Генерация структуры каталогов

Организуйте подмодуль в папки domain, data и presentation по пути src/modules/{module-name}/{sub-module}/.

### Step 2: Шаг 2: Определение доменной сущности и контрактов

Создайте богатые модели домена с неизменяемыми обновлениями и интерфейсами репозиториев в слое домена.

### Step 3: Шаг 3: Реализация сервиса данных и репозитория

Реализуйте объекты передачи данных, HTTP-сервисы с IApiService, мапперы и реализации репозиториев.

### Step 4: Шаг 4: Разработка хука ViewModel

Используйте useCrudViewModel с TanStack Query для управления пагинацией, сортировкой, поиском и мутациями.

### Step 5: Шаг 5: Создание компонентов пользовательского интерфейса

Создавайте представления с помощью компонентов дизайн-системы @core/ui, избегая стандартных элементов HTML-форм.

### Step 6: Шаг 6: Регистрация в DI-контейнере

Подключите новый сервис и репозиторий в di.ts контейнере модуля с отложенными геттерами.

### Step 7: Шаг 7: Интеграция страницы маршрута Vite + TanStack Router

Предоставьте доступ к функциональности через TanStack Router в src/app/(modules)/{route}/page.tsx с метаданными.

## Шаг 1: Структура каталогов и иерархия файлов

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

## Шаг 2: Доменная сущность и контракты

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

## Шаг 3: Слой сервиса, маппера и репозитория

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

## Шаг 6: Регистрация в контейнере внедрения зависимостей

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

## Шаг 4: Хук ViewModel и логика состояния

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

## Шаг 5: Представление и компоненты интерфейса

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

## Шаг 7: Привязка страницы в TanStack Router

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
> Убедитесь, что все файлы типизированы, проходят строгий линтинг и не создают циклических зависимостей перед коммитом.

---

## See Also

- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Система CRUD](../../technical-docs/25-frontend)
- [Чистая архитектура бэкенда и CQRS](../../technical-docs/27-tutorials/tut-foundations)

