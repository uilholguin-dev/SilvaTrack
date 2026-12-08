# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) · Versionado: SemVer.

## [Sin publicar]

### Agregado
- HU-03 · Ver panel: total de árboles y desglose por estado según la intervención más reciente (CA-03.1 a CA-03.4, D-05).
- HU-05 · Código automático: consecutivo ARB-### editable y rechazo de códigos repetidos (CA-05.1 a CA-05.6, D-06). La pantalla de captura llega con HU-04.
- Migración local v2: tabla `intervencion` con lo necesario para el estado del Panel.
- Decisiones D-05 y D-06 en el contrato.
- App Expo en `apps/mobile` (SDK 58, Expo Router, SQLite local con migraciones).
- HU-01 · Crear proyecto: formulario, validación por campo, confirmación de contrato repetido y Panel con el total de árboles (CA-01.1 a CA-01.3).
- `@silvatrack/shared`: esquema Zod de `ProyectoNuevo` y catálogo de municipios.
- Contrato de especificación v1.0 (`specs/CONTRATO.md`), aprobado el 2026-12-03.
- 19 historias de usuario con criterios de aceptación.
- Esquema SQL v1.0, matriz de campos obligatorios y catálogos base del SAU.
- Paquete `@silvatrack/shared` con el cálculo del DAP equivalente y la validación de dendrometría (HU-07).
