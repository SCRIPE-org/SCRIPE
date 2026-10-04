# Facturación a Clientes y Cobros

Cálculo de impuestos e IVA, expedición de facturas en PDF, imputación de cobros y abonos.

Gestiona el ciclo de vida de cobro emitiendo facturas y conciliando cobros bancarios con cuentas de clientes.

> [!TIP]
> **Cumplimiento Fiscal e IVA**
> 
> Motores fiscales configurables para adaptarse a las normativas de IVA e impuestos locales.

## Estados de Factura y Gestión de Deuda

Seguimiento automático de vencimientos y reclamación de impagados.

## Motor de Imputación de Cobros

Asignación exacta de cobros a partidas concretas de la factura.

## APIs de Facturación y Cobros

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/finance/customer-invoices` | Consultar facturas de clientes con filtros de estado | Bearer JWT | `finance.invoices.view` |
| `POST` | `/api/v1/finance/recorded-payments` | Imputar cobro bancario recibido a una factura pendiente | Bearer JWT | `finance.payments.create` |

---

## See Also

- [Finanzas y Conciliación Multicanal](../../technical-docs/07-module-finance)
- [Libro Mayor por Partida Doble y Plan Contable](../../technical-docs/07-module-finance)

