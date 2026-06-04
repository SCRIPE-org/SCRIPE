# Stripe Connect y Comisiones

Documentación detallada para el registro de inquilinos, cuentas personalizadas, pagos divididos y gestión de comisiones.

El módulo Stripe Connect proporciona capacidades de facturación multi-inquilino. Permite a los inquilinos conectar sus cuentas de Stripe para cobrar a sus clientes, con soporte para una comisión de plataforma automatizada.

## Flujo de Registro de Inquilinos

Los inquilinos se registran en el centro de pagos mediante un flujo de registro autoservicio.

### Step 1: Inicio del Registro

El administrador del inquilino inicia la conexión desde el panel de control, solicitando un enlace único de registro.

### Step 2: Verificación de Stripe

El inquilino es redirigido a Stripe para verificar sus datos comerciales, cuentas bancarias y cumplimiento.

### Step 3: Activación de Cuenta

Al completar, Stripe redirige de vuelta a la plataforma. El webhook procesa la actualización y activa la cuenta.

## Motor de Comisiones de la Plataforma

Cobre comisiones por las ventas de los inquilinos de forma dinámica mediante un sistema contable de transacciones.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## Endpoints del Centro de Pagos

Los endpoints de Stripe Connect y comisiones están gestionados por StripeConnectController, TenantStripeConnectController y CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Inicia la sesión de registro de Stripe Connect para el inquilino | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Obtiene el estado de la cuenta conectada del inquilino y el estado de transferencias | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Obtiene estadísticas y tendencias de las comisiones cobradas | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | Lista las facturas de comisiones generadas con filtros de estado | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Perdona una factura de comisión de un inquilino (marcada como pagada) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Reintenta el cobro manual e inmediato de una factura de comisión | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Resumen de Derechos](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

