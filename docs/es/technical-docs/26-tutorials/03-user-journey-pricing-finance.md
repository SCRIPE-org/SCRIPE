# Tarificación Dinámica y Contabilidad por Partida Doble

Guía para configurar matrices de tarifas, recargos por horas punta, cotizaciones criptográficas y liquidaciones de libro mayor.

Vincule su catálogo a algoritmos de precios dinámicos, emita cotizaciones a prueba de manipulaciones y liquide cuentas de forma equilibrada.

> [!TIP]
> **Integridad Financiera**
> 
> El balance invariable débito-crédito asegura total conformidad y auditoría en todas las transacciones financieras.

## Paso 1: Creación de Listas de Tarifas y Multidivisa

Defina precios base por hora, libros de divisas y estructuras de niveles para espacios y servicios.

## Paso 2: Reglas Dinámicas y Horas Punta

Aplique recargos y descuentos según franja horaria, nivel del cliente y anticipación de reserva.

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

## Paso 3: Cotizaciones Criptográficas Seguras

Genere cotizaciones firmadas con HMAC-SHA256 que bloquean el precio durante el pago evitando fraudes.

## Paso 4: Libro Mayor y Plan de Cuentas

Registre asientos contables de débito y crédito en cuentas segregadas con balance automático.

## Paso 5: Facturación, Pagos y Liquidaciones Partidas

Genere facturas fiscales reglamentarias, cobre pagos y ejecute transferencias divididas a socios.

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
- [Jerarquía de Instalaciones y Reservas Concurrentes](../../technical-docs/26-tutorials)

