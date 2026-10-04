# Aislamiento de Datos por Inquilino

Sus datos corporativos están completa y criptográficamente separados de cualquier otra organización en SCRIPE.

Sus datos son exclusivamente suyos. Cada empresa en SCRIPE opera dentro de un entorno blindado, autónomo y privado.

## ¿Qué Significa el Aislamiento para su Negocio?

Visualice su espacio en SCRIPE como una oficina privada y acorazada dentro de un edificio seguro: nadie ajeno puede ver ni acceder a sus operaciones.

### users Datos de Usuarios y Empleados

Perfiles, roles y credenciales existen estrictamente confinados a su entorno corporativo.

### folder Archivos y Documentos Almacenados

Todos los archivos adjuntos y reportes están almacenados bajo cifrado exclusivo para su empresa.

### settings Configuraciones y Preferencias

Sus reglas de negocio, flujos e integraciones son enteramente confidenciales.

### bell Notificaciones y Eventos

La información operativa se canaliza exclusivamente hacia los miembros autorizados de su equipo.

### clipboard-list Registro Inmutable de Auditoría

Historial detallado e incorruptible de todas las transacciones para control interno y regulatorio.

### shield Roles y Permisos Granulares

Las políticas de control de acceso se aplican con rigor estricto dentro de su contexto empresarial.

## Dos Empresas, Cero Mezcla de Datos

Independientemente del volumen de clientes en la plataforma, las entidades de datos permanecen aisladas y sin intersección.

```text
┌──────────────────────────────────────────────────────────────────┐
│                        SCRIPE Platform                           │
│                                                                  │
│  ┌───────────────────────────┐   ┌───────────────────────────┐  │
│  │      Company A Workspace  │   │      Company B Workspace  │  │
│  │  ─────────────────────── │   │  ─────────────────────── │  │
│  │  👥  Team: 42 members     │   │  👥  Team: 18 members     │  │
│  │  📁  Files: 1,200 items   │   │  📁  Files: 340 items     │  │
│  │  ⚙️   Settings: Custom    │   │  ⚙️   Settings: Custom    │  │
│  │  📋  Audit Logs: Private  │   │  📋  Audit Logs: Private  │  │
│  │  🔔  Notifications: Own   │   │  🔔  Notifications: Own   │  │
│  │                           │   │                           │  │
│  │  ❌ Cannot see Company B  │   │  ❌ Cannot see Company A  │  │
│  └───────────────────────────┘   └───────────────────────────┘  │
│                                                                  │
│              🔒 Zero Cross-Workspace Data Access 🔒              │
└──────────────────────────────────────────────────────────────────┘
```

## Arquitectura Zero-Trust como Garantía

SCRIPE fue concebido para que ningún entorno pueda acceder a otro, garantizado mediante controles en cada nivel del sistema.

- Cada solicitud HTTP está atada al identificador único del inquilino, impidiendo retornos cruzados de datos
- Tokens de autenticación vinculados a la organización para neutralizar movimientos laterales
- El personal de soporte de SCRIPE solo accede mediante su autorización explícita y con registro completo
- Cifrado integral de punta a punta tanto en reposo como en tránsito
- Aislamiento reforzado en las consultas de base de datos para impedir omisiones por errores de código

> [!TIP]
> La separación a nivel de base de datos garantiza que un eventual error de software nunca comprometa la privacidad de los datos.

## Cumplimiento Normativo y Auditoría

Nuestra arquitectura facilita el cumplimiento de normativas estrictas como GDPR, HIPAA y estándares SOC 2.

### file-check Cumplimiento con RGPD y Privacidad

Herramientas integradas para exportación y derecho al olvido conforme a la legislación vigente.

### activity Pistas de Auditoría Inalterables

Registros cronológicos precisos que facilitan auditorías de seguridad e inspecciones regulatorias.

### lock Cifrado Avanzado de Datos

Estándar AES-256 para reposo y TLS 1.3 para todas las comunicaciones en tránsito.

### map-pin Residencia Geográfica de Datos

Capacidad de seleccionar la región geográfica de alojamiento para cumplir con leyes de soberanía de datos.

| Área de Cumplimiento | Qué Ofrece SCRIPE | A Quién Beneficia |
| --- | --- | --- |
| Aislamiento de datos | Separación a nivel de espacio de trabajo forzada en capa de base de datos | Todas las empresas |
| Registro de auditoría | Registros inmutables de cada acción, exportables para auditores | Industrias reguladas: finanzas, salud, sector público |
| Cifrado de datos | AES-256 en reposo, TLS 1.3 en tránsito | Empresas que manejan información confidencial |
| Residencia de datos | Selección de región geográfica para almacenamiento | Empresas con exigencias de soberanía de datos local |

## Preguntas Frecuentes sobre Aislamiento

- ¿Puede el personal de SCRIPE ver mis datos? Únicamente con permiso temporal expreso y bajo registro estricto en auditoría.
- ¿Qué sucede si cancelo mi suscripción? Los datos se preservan 30 días para exportación y luego son eliminados irreversiblemente.
- ¿Puedo solicitar una copia total de mi información? Sí, los clientes Enterprise disponen de herramientas para exportaciones masivas integrales.
- ¿Se comparten bases de datos entre clientes? El aislamiento lógico y criptográfico es total; el plan Enterprise ofrece opciones de bases de datos dedicadas.

> [!NOTE]
> La integridad de los datos no es negociable. Proporcionamos toda la documentación técnica que requieran sus departamentos de seguridad y legal.

---

## See Also

- [Multitenencia Empresarial (Multi-Tenancy)](../../commercial-docs/22-enterprise)
- [Garantías de Nivel de Servicio (SLAs)](../../commercial-docs/22-enterprise)
- [Protección de Datos y Privacidad](../../commercial-docs/23-security)

