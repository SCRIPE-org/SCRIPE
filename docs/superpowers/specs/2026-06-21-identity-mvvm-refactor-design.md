# Design Specification: Identity Module MVVM & Clean Architecture Remediation

This specification details the architectural review findings and refactoring design for the `identity` module submodules (`tenants`, `user-groups`, `roles`, `admin`, `auth`) across both the frontend (Next.js) and backend (.NET 10). It documents existing Clean Architecture and MVVM boundary violations and defines the remediation strategy.

---

## 1. Architectural Guidelines Context

To maintain SCRIPE's enterprise-grade maintainability, scalability, and security:
1. **Frontend (MVVM Pattern)**:
   - **Views / Components / Dialogs / Tabs** must *never* directly reference the Dependency Injection container (`systemContainer`).
   - All data fetching (`useQuery`), mutations (`useMutation`), state management, and callback logic must reside in a dedicated ViewModel React hook (located in `viewmodels/` folder).
   - Interactive UI elements must utilize `@core/ui/*` design system components (e.g. `Button`, `Input`, `Label`) instead of native HTML tags.
2. **Backend (CQRS & AstraFlow)**:
   - **Controllers** must *never* inject database repositories or perform direct database queries/mutations.
   - All data queries and writes must be dispatched as Query/Command records through the AstraFlow mediator (`_mediator.Send`), leveraging the pipeline behaviors (FluentValidation, Authorization, Caching, Auditing).

---

## 2. Frontend Violations Audit (MVVM)

An automated scan of the frontend `identity` module submodules identified **17 files** violating the presentation boundaries:

### Detailed Frontend Violation Catalog

| File Path | Violation Type | Severity | Description | Remediation Direction |
| :--- | :--- | :---: | :--- | :--- |
| `identity/tenants/src/presentation/views/TenantDetailPage.tsx` | DI & Query Leak | **High** | Imports `systemContainer` and calls `useQuery` inline to fetch tenant entity. | Refactor to consume a new `useTenantDetailViewModel` hook. |
| `identity/tenants/src/presentation/components/TenantHeader.tsx` | DI & Action Leak | **High** | Imports `systemContainer` and performs inline update, delete, and toggle-status async mutations. | Defer edit, delete, and toggle-status states/methods to a new `useTenantHeaderViewModel` hook. |
| `identity/tenants/src/presentation/components/TenantStats.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and fetches stats using direct async calls. | Route statistics fetching through a new `useTenantStatsViewModel` hook. |
| `identity/tenants/src/presentation/components/TenantNodeCard.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and executes `useQuery` for tenant stats inline. | Decompose into a view model or pass pre-fetched stats from VM. |
| `identity/tenants/src/presentation/components/TenantDeleteDialog.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and calls `tenantRepository.getDescendantCount` via inline `useQuery`. | Create `useTenantDeleteViewModel` or inject stats from header VM. |
| `identity/tenants/src/presentation/components/cards/TenantSubscriptionCard.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and queries promos using inline `useQuery`. | Integrate promotion query into `useTenantSubscriptionViewModel`. |
| `identity/tenants/src/presentation/components/tabs/TenantEntitlementsTab.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and queries resolved features using inline `useQuery`. | Extract entitlements querying to `useTenantEntitlementsViewModel`. |
| `identity/tenants/src/presentation/components/tabs/TenantRolesTab.tsx` | DI & Mutation Leak | **Medium** | Imports `systemContainer` and performs inline permission resync mutations via `useMutation`. | Delegate resync mutation and loading states to `useTenantRolesViewModel`. |
| `identity/tenants/src/presentation/components/PermissionsPicker.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and queries permissions database directly. | Create `usePermissionsPickerViewModel` or pass data from parent VM. |
| `identity/user-groups/src/presentation/components/SetRolesDialog.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and directly queries roles using `useQuery`. | Create dedicated `useSetRolesViewModel` for user groups. |
| `identity/user-groups/src/presentation/components/SetRestrictionsDialog.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and directly queries permissions using `useQuery`. | Create dedicated `useSetRestrictionsViewModel` for user groups. |
| `identity/user-groups/src/presentation/components/AssignToGroupDialog.tsx` | DI & Mutation Leak | **High** | Imports `systemContainer`, executes direct queries and mutations (`addMembers`, `setRoles`). | Refactor queries and mutations into a new `useAssignToGroupViewModel` hook. |
| `identity/user-groups/src/presentation/components/AddMembersDialog.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and queries admins directly using `useQuery`. | Create dedicated `useAddMembersViewModel` for user groups. |
| `identity/admin/src/presentation/components/AdminTransferDialog.tsx` | DI & Query Leak | **High** | Imports `systemContainer` and runs tenant/role searches directly against repositories. | Relocate repository queries to a new `useAdminTransferViewModel` hook. |
| `identity/admin/src/presentation/components/ManageRolesDialog.tsx` | DI & Query Leak | **High** | Imports `systemContainer` and executes direct queries/mutations (`useQuery`/`useMutation`). | Relocate roles query/sync mutations to a new `useManageRolesViewModel` hook. |
| `identity/roles/src/presentation/components/RoleDeleteDialog.tsx` | DI & Query Leak | **Medium** | Imports `systemContainer` and executes direct queries for admin/role counts. | Create dedicated `useRoleDeleteViewModel` to compute count checks. |
| `identity/roles/src/presentation/hooks/useRoleSelector.ts` | DI Leak | **Low** | Hook directly imports `systemContainer` instead of injecting via repository wrappers. | Expose role-selection querying via clean VM interfaces. |

---

## 3. Backend Violations Audit (Clean Architecture & CQRS)

The review of the backend `Identity` module controllers identified **6 controllers** violating CQRS boundaries by injecting and invoking repositories directly instead of dispatching query/command handlers:

### Detailed Backend Violation Catalog

| Controller File Path | Violation Type | Severity | Description | Remediation Direction |
| :--- | :--- | :---: | :--- | :--- |
| `API/Controllers/Tenancy/TenantsController.cs` | Direct Repo Usage | **Medium** | Injects `ITenantRepository` and calls `GetDescendantCountAsync` inside the `GetDescendantCount` endpoint (Line 385). | Introduce a `GetTenantDescendantCountQuery` and handler. Dispatch via `_mediator.Send`. |
| `API/Controllers/Identity/RolesController.cs` | Direct Repo Usage | **Medium** | Injects `IRoleRepository` and calls `CountAdminsWithRoleAsync` inside the `GetAdminCount` endpoint (Line 168). | Introduce a `GetRoleAdminCountQuery` and handler. Dispatch via `_mediator.Send`. |
| `API/Controllers/Customization/CustomizationController.cs` | Direct Repo Usage | **Medium** | Injects `ITenantRepository` and `ICustomizationRepository` to fetch system settings and theme logs directly (Lines 100, 128). | Refactor customizations settings endpoints to use AstraFlow queries. |
| `API/Controllers/Auth/SamlClientController.cs` | Controller Logic Bloat | **High** | Injects 5 repositories (`IExternalLoginRepository`, `IAdminRepository`, etc.) and performs heavy authentication/token generation logic in endpoint methods (Lines 90, 144, 153). | Wrap authentication logic in custom MediatR Commands (e.g. `AuthenticateExternalSamlUserCommand`). |
| `API/Controllers/Auth/SamlServerController.cs` | Direct Repo Usage | **Medium** | Injects `IOAuthApplicationRepository` and calls it directly to fetch configuration (Line 52). | Introduce a `GetOAuthApplicationBySamlIssuerQuery` to isolate data retrieval. |
| `API/Controllers/Auth/UserAuthController.cs` | Direct Repo Usage | **Medium** | Injects `IExternalLoginRepository` and `IIdentityProviderRepository` as `[FromServices]` controller arguments instead of using mediator queries. | Shift external login/IdP lookup logic into their respective commands/queries. |

---

## 4. Remediation Design & Architecture Blueprint

### Frontend Refactoring Pattern

For each violating view component, we will separate concerns using the following standard MVVM format:

1. **ViewModel Hook (`use[Name]ViewModel.ts`)**:
   - Houses the TanStack `useQuery` or `useMutation` hooks.
   - Accesses `systemContainer` fields.
   - Prepares data formatting and translation wrappers.
   - Exposes clear, readable parameters and callback events to the view.
2. **View Component (`[Name].tsx`)**:
   - Invokes the ViewModel hook.
   - Renders components solely based on state fields and triggers handlers on interactions.
   - Banned imports: `systemContainer`, `useQuery`, `useMutation`, `@tanstack/react-query`.

#### Example Structure: `TenantDetailPage` ViewModel Integration

```typescript
// viewmodels/useTenantDetailViewModel.ts
import { useQuery } from "@tanstack/react-query";
import { systemContainer } from "@modules/identity/di";
import { useBreadcrumbOverride } from "@/core/hooks/use-breadcrumb-override";

export function useTenantDetailViewModel(tenantId: string) {
  const query = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => systemContainer.tenantRepository.getById(tenantId),
  });

  // Automatically apply breadcrumbs override inside the VM
  useBreadcrumbOverride([
    { label: "Tenants", path: "/tenants" },
    { label: query.data?.name ?? "Loading...", path: `/tenants/${tenantId}` },
  ]);

  return {
    tenant: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
```

```tsx
// views/TenantDetailPage.tsx
import { useTenantDetailViewModel } from "../viewmodels/useTenantDetailViewModel";

export function TenantDetailPage({ params }: { params: { id: string } }) {
  const { tenant, isLoading, isError } = useTenantDetailViewModel(params.id);

  if (isLoading) return <LoadingSpinner />;
  if (isError || !tenant) return <ErrorAlert />;

  return (
    <div className="space-y-6">
      <TenantHeader tenant={tenant} />
      <TenantStats tenantId={tenant.id} />
      {/* ... tabs */}
    </div>
  );
}
```

---

## 5. Verification Plan

### Automated Verification
- Run `pnpm run build` inside `SCRIPE-Frontend` to verify zero TypeScript errors.
- Run `scripe check` from project root to verify code quality, lints, and locale mappings.

### Manual Verification
1. **Tenant Details & Lifecycle**: Verify navigation, edit/delete actions, toggle status, and tenant stats in the dashboard.
2. **User Groups & Roles**: Verify role assignment dialogs, permission restrictions dialogs, and admin member additions.
3. **Admin Transfer**: Verify transfer search triggers for tenants/roles and completes the transfer operation.
