# HU-12 · Sincronizar

**Épica:** E5. Sincronización
**Prioridad:** M · **Sprint:** S3 · **Estado:** Lista para desarrollo

Como Contratista quiero que los registros se envíen solos cuando haya señal para no perder trabajo.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-12.1 Dado 50 registros en Borrador listos y señal disponible, cuando sincronizo, entonces pasan a Ingreso y se suben las fotos.
- CA-12.2 Dado un corte de red a mitad de la sincronización, entonces no se duplica ni se pierde ningún registro (idempotencia).
- CA-12.3 Dado un conflicto (el mismo registro editado en dos equipos), entonces gana la versión del servidor y la otra queda como copia para revisar.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: RNF-01

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-12.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
