# HU-13 · Bandeja del interventor

**Épica:** E6. Revisión (v1: solo el contratista)
**Prioridad:** fase 2 · **Sprint:** — · **Estado:** Fase 2 (fuera de la v1)

Como Interventor quiero ver los registros en Ingreso en lista y en mapa, con filtros, para revisarlos uno a uno.

## Criterios de aceptación

- CA-13.1 Dado un registro revisado, cuando doy VB, entonces pasa a VB Interventor con mi usuario y la hora.
- CA-13.2 Dado un rechazo, entonces la observación es obligatoria y el registro vuelve al contratista.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-13.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
