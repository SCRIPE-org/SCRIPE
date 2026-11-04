# Viaje de Precios y Finanzas

Clase magistral sobre configuración de matrices de precios dinámicos, pasarelas de pago y contabilidad de partida doble.

Siga las operaciones financieras desde el cálculo de tarifas según demanda hasta la conciliación contable multimoneda.

> [!TIP]
> **Garantía de partida doble**
> 
> Cada transacción en el libro mayor impone estrictamente que los débitos sean iguales a los créditos sin errores de redondeo.

## Paso 1: Reglas de tarifas dinámicas y precios pico

Establezca multiplicadores para horas punta, recargos de fin de semana y niveles de descuento para socios.

## Paso 2: Pago e intención de pago

Inicie sesiones de pago seguras mediante Stripe, Fawry o HyperPay con verificación criptográfica de firmas.

<!-- Rate Card Definition (POST /api/v1/pricing/rate-cards) -->
```json
{
  "name": "Standard Prime-Time Rate Card",
  "resourceKind": "Court.Tennis",
  "baseHourlyRate": 75.00,
  "currency": "USD",
  "modifiers": [
    {
      "name": "Peak Evening Surcharge",
      "type": "Percentage",
      "value": 25.0,
      "conditions": {
        "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "startTime": "18:00",
        "endTime": "22:00"
      }
    },
    {
      "name": "Member Tier Discount",
      "type": "Percentage",
      "value": -15.0,
      "conditions": {
        "customerTier": "GoldMember"
      }
    }
  ]
}
```

## Paso 3: Ingestión de webhooks y confirmación de transacciones

Gestione webhooks asíncronos de proveedores de pago de forma idempotente con el patrón transactional outbox.

## Paso 4: Asiento contable de partida doble

Registre automáticamente asientos contables equilibrados de débito y crédito en cuentas de ingresos, impuestos y cobros.

## Paso 5: Facturación automatizada y cumplimiento tributario

Emita facturas electrónicas con resúmenes criptográficos QR integrados y trazabilidad de auditoría.

<!-- Double-Entry Transaction Balance Sheet -->
```text
Transaction: TX-2026-8812 (Reservation Confirmation)
├── Debit:  Accounts Receivable (Asset 1100)        $93.75
└── Credit: Venue Booking Revenue (Revenue 4100)    $85.23
└── Credit: Sales Tax Payable (Liability 2200)       $8.52
─────────────────────────────────────────────────────────────
SUM DEBITS = $93.75 | SUM CREDITS = $93.75 (BALANCED: OK)
```

---

## See Also

- [Catálogo y Motor de Precios Dinámico](../../technical-docs/06-module-catalog-pricing)
- [Finanzas y Conciliación Multicanal](../../technical-docs/07-module-finance)
- [Viaje de Reserva de Espacios](../../technical-docs/27-tutorials/tut-user-journeys)

