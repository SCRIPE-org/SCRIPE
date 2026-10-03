# Reglas Dinámicas y Recargos

Motor de evaluación de reglas, multiplicadores en horas punta, descuentos anticipados y clima.

Las reglas dinámicas ajustan el precio base según demanda en tiempo real, franja horaria y perfil del cliente.

> [!NOTE]
> **Evaluación Funcional Pura**
> 
> Las canalizaciones de precios operan como funciones deterministas sin efectos secundarios.

## Tramos Progresivos por Volumen

Precios escalonados con descuentos automáticos al aumentar horas contratadas.

## Recargos Temporales y Horas Punta

Factores de incremento dinámico aplicables en tardes y fines de semana.

## Canal de Evaluación de Reglas

Secuencia ordenada: Tarifa base -> Recargo horario -> Descuento cliente -> Límite final.

---

## See Also

- [Catálogo y Motor de Precios Dinámico](../../technical-docs/06-module-catalog-pricing)
- [Listas de Tarifas y Matrices Multidivisa](../../technical-docs/06-module-catalog-pricing)
- [Cotizaciones Criptográficas y Checkout](../../technical-docs/06-module-catalog-pricing)

