# Viaje de Cumplimiento y Gobernanza

Clase magistral para delegados de protección de datos sobre derecho al olvido GDPR, análisis forense y auditorías SOC2.

Garantice un cumplimiento estricto de las normativas internacionales de privacidad, registro inmutable de auditoría y exportación forense.

> [!WARNING]
> **Registro inmutable de auditoría**
> 
> Las entradas de auditoría están encadenadas criptográficamente en almacenamiento de sólo adición para garantizar no repudio.

## Paso 1: Monitorización en tiempo real de incidentes de seguridad

Supervise fallos de autenticación, picos de límite de tasa e intentos de escalada de privilegios en tiempo real.

## Paso 2: Análisis forense de registros de auditoría del sistema

Consulte pistas de auditoría estructuradas con filtrado de inquilino, atribución de actor e historiales de cambios.

## Paso 3: Solicitud de supresión de datos según GDPR (DSR)

Ejecute solicitudes automatizadas de derecho al olvido con anonimización en cascada a través de todos los esquemas.

<!-- Submit DSR Erasure Request (POST /api/v1/compliance/dsr) -->
```bash
curl -X POST http://localhost:5000/api/v1/compliance/dsr \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subjectEmail": "user@example.com",
    "requestType": "RightToErasure",
    "verificationMethod": "MagicLinkConfirmed",
    "cascadePurge": true
  }'
```

## Paso 4: Paneles ejecutivos de BI y transmisión de eventos

Transmita telemetría de cumplimiento a ClickHouse y visualice indicadores clave de gobernanza en paneles ejecutivos.

---

## See Also

- [Módulo de Cumplimiento](../../modules/compliance/compliance-overview)
- [Analítica de Ingresos e Inteligencia de Negocio](../../modules/analytics/analytics-overview)
- [Visión General de la Seguridad](../../technical-docs/22-security)

