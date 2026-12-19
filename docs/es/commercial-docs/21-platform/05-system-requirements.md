# Requisitos de Sistema e Infraestructura

Perfiles de hardware de referencia, cadenas de herramientas (toolchains) de software necesarias y configuraciones de red exactas requeridas para alojar SCRIPE en diversas escalas de implementación.

SCRIPE está diseñado para ser extraordinariamente eficiente en el uso de los recursos. Si bien se escala dinámicamente para consumir clústeres masivos en la nube, puede iniciarse cómodamente y ejecutar todo su conjunto de pruebas en la computadora portátil de un desarrollador estándar.

## Estaciones de Trabajo de Desarrollo Local

| Componente | Mínimo | Recomendado |
| --- | --- | --- |
| CPU | 4 núcleos (Intel i5 / AMD Ryzen 5) | 8 núcleos (Intel i7+ / AMD Ryzen 7+) |
| RAM | 8 GB | 16 GB+ |
| Disco | 20 GB libres (SSD) | 50 GB libres (NVMe SSD) |
| Sistema Operativo | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| SDK de .NET | 10.0+ | Última 10.x |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (opcional) | Última versión estable |
| IDE | VS Code + extensiones | Rider / VS 2022 + VS Code |

## Servidores Monolíticos de Producción

| Componente | Mínimo | Recomendado (100+ usuarios) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| RAM | 4 GB | 8-16 GB |
| Disco | 40 GB SSD | 100 GB SSD |
| Base de Datos | Mismo servidor (pequeño) | Servidor DB dedicado |
| Red | 100 Mbps | 1 Gbps |
| Sistema Operativo | Windows Server 2022 / Ubuntu 22.04 | Mismo |
| Certificado SSL | Obligatorio (Let's Encrypt) | Certificado firmado por CA |

## Topologías de Microservicios Globales

| Componente | Por Servicio | Servicios Compartidos |
| --- | --- | --- |
| CPU por contenedor | 1-2 vCPUs | N/A |
| RAM por contenedor | 512 MB - 2 GB | N/A |
| Base de Datos | Compartida o dedicada | Agrupada (HA - Alta Disponibilidad) |
| Redis | N/A | 2+ GB RAM, agrupada |
| Equilibrador de carga | N/A | Application LB (YARP / Nginx) |
| Orquestación Contenedores | N/A | Docker Compose / Kubernetes |
| Monitorización | N/A | Prometheus + Grafana / Application Insights |

## Líneas Base de Hardware para Bases de Datos

| Base de Datos | RAM Mínima | Disco Mínimo | Notas |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 GB | 50 GB | Edición Express gratis para < 10 GB de datos |
| PostgreSQL 16 | 2 GB | 30 GB | Open-source, mejor relación costo-rendimiento |
| Oracle 21c | 8 GB | 100 GB | Se requiere licenciamiento empresarial |
| SQLite | N/A | 1 GB | Solo dev/test, basado en archivos |

## Topología de Red y Puertos

- Puerto 443 (HTTPS) — Requerido para todos los despliegues de producción
- Puerto 80 (HTTP) — Redirigir a HTTPS únicamente
- Puerto 5000/5001 — Backend Kestrel (detrás del proxy inverso)
- Puerto 3000 — Frontend Vite + TanStack Router (detrás del proxy inverso)
- Puerto 6379 — Redis (solo red interna)
- Puerto 1433/5432/1521 — Base de datos (solo red interna)
- Soporte WebSocket — Requerido para las funciones en tiempo real de SignalR

> [!TIP]
> Consejo para la migración a la nube: SCRIPE es completamente agnóstico respecto a la nube. Implemente en AWS ECS, Azure App Services o Google Kubernetes Engine (GKE) utilizando nuestras plantillas de Infraestructura como Código (IaC).

---

## See Also

- [Arquitecturas de Despliegue](../../commercial-docs/21-platform)
- [El Stack Tecnológico Empresarial](../../commercial-docs/21-platform)

