# HU-02 · Cargar mapa MBTiles

**Épica:** E1. Proyectos y mapa sin conexión
**Prioridad:** M · **Sprint:** S1 · **Estado:** Lista para desarrollo

Como Contratista quiero cargar un archivo .mbtiles para ver la ortofoto sin señal.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-02.1 Dado un .mbtiles válido de hasta 2 GB, cuando lo cargo, entonces el mapa se ve en modo avión.
- CA-02.2 Dado un archivo que no es MBTiles (no es SQLite, le faltan las tablas `tiles` o `metadata`, o no tiene teselas), cuando lo cargo, entonces se rechaza con un mensaje claro.
- CA-02.3 Dado un MBTiles vectorial (PBF), cuando lo cargo, entonces se rechaza porque el mapa solo dibuja imágenes PNG, JPG o WEBP (D-07).
- CA-02.4 Dado un archivo de más de 2 GB, cuando lo cargo, entonces se rechaza antes de copiarlo (D-07).
- CA-02.5 Dado un MBTiles válido, cuando se extrae, entonces cada tesela queda en `tiles/{proyecto}/{z}/{x}/{y}.{formato}` con la fila Y invertida (TMS a XYZ) y un `metadata.json` con formato, zooms y límites (D-07).
- CA-02.6 Dado un proyecto ya creado sin ortofoto, cuando abro su tarjeta en el Panel, entonces puedo cargarla desde ahí (D-07).

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-02.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
