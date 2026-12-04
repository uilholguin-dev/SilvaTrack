# HU-14 · Aprobación en lote

**Épica:** E6. Revisión (v1: solo el contratista)
**Prioridad:** fase 2 · **Sprint:** — · **Estado:** Fase 2 (fuera de la v1)

Como Funcionario quiero aprobar varios registros con VB a la vez para ahorrar tiempo.

## Criterios de aceptación

- CA-14.1 Dado 20 registros seleccionados, cuando apruebo, entonces los 20 quedan Aprobados con una sola observación y cada uno conserva su auditoría.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-14.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
