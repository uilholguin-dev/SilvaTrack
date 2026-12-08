# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) · Versionado: SemVer.

## [Sin publicar]

### Agregado
- HU-04 · Capturar punto: GPS en vivo con su precisión, confirmación o ajuste en el mapa si es peor que 10 m, aviso de duplicado a menos de 1 m y código ARB editable (CA-04.1 a CA-04.3). Los árboles aparecen en el mapa del proyecto.
- Migración local v4: `individuo.lat`, `lng`, `precision_m` y `capturado_en`.
- `@silvatrack/shared`: reglas de ubicación (precisión máxima, distancia y vecinos cercanos).
- HU-01 · CA-01.4: no se permiten dos proyectos con el mismo nombre.
- Formulario de proyecto: calendario para la fecha, Medellín por defecto, plantilla oculta (solo existe la estándar) y textos y botones más grandes para usar en campo.
- HU-02 · Cargar mapa MBTiles: validación del archivo, extracción de teselas (TMS a XYZ) con su metadata.json, carga al crear el proyecto o desde el Panel y pantalla de mapa sin conexión (CA-02.1 a CA-02.6, D-07).
- Migración local v3: `proyecto.mbtiles_ref`.
- `app.config.ts`: la clave de Google Maps para Android se lee de `EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY`.
- `scripts/mbtiles-muestra.py`: genera un MBTiles de prueba sobre Medellín.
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
