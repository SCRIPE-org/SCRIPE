# Finanzas del Mercado

Procesamiento de compras, cálculo de saldos y transferencias a desarrolladores.

El subsistema financiero registra compras, gestiona los saldos de los desarrolladores y procesa los pagos.

## Endpoints Financieros

Las finanzas del mercado están controladas por AppFinancialsController y tareas en segundo plano.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Obtiene el saldo del desarrollador y el historial de ingresos | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | Lista el historial de transferencias realizadas | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Solicita un pago manual para ingresos acumulados | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Endpoint de administrador para procesar pagos en lote | AdminOnly | `marketplace.financials.process_payouts` |

## Flujo de Procesamiento de Pagos

El procesamiento de transferencias liquida los saldos de forma segura.

### Step 1: Registro de Transacción

Cuando un inquilino compra una aplicación, se registra la transacción, se separa la comisión y se acredita el saldo al desarrollador.

### Step 2: Procesamiento por Lotes

La tarea PayoutBatchJob reúne las solicitudes de pago aprobadas y las agrupa para su liquidación.

### Step 3: Transferencia de Fondos

Los pagos se procesan vía Stripe Connect, transfiriendo los saldos a la cuenta del desarrollador.

---

## See Also

- [Resumen del Mercado](../../technical-docs/09-modules/marketplace)
- [Catálogo de Apps](../../technical-docs/09-modules/marketplace)
- [Envíos de Apps](../../technical-docs/09-modules/marketplace)

