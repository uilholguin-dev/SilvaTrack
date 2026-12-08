# HU-03 · Ver panel

**Épica:** E1. Proyectos y mapa sin conexión
**Prioridad:** M · **Sprint:** S1 · **Estado:** Lista para desarrollo

Como Contratista quiero ver los proyectos con el total de individuos y su estado para saber el avance.

## Criterios de aceptación

- CA-03.1 Dado un proyecto con 242 individuos, cuando abro el Panel, entonces ve «242 árboles en base» y el desglose por estado.
- CA-03.2 Dado un individuo con varias intervenciones, cuando abro el Panel, entonces cuenta en el estado de su intervención más reciente (D-05).
- CA-03.3 Dado un individuo sin intervenciones, cuando abro el Panel, entonces cuenta como Borrador (D-05).
- CA-03.4 Dado un individuo eliminado (`deleted_at`), cuando abro el Panel, entonces no se cuenta ni en el total ni en el desglose (D-05).

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-03.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
