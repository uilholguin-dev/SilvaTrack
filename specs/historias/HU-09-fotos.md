# HU-09 · Fotos

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S2 · **Estado:** Lista para desarrollo

Como Contratista quiero tomar entre 1 y 6 fotos por visita con fecha y coordenada para evidenciar el trabajo.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-09.1 Dado una foto tomada, entonces se guarda comprimida a 1600 px como máximo, con la fecha y la coordenada en sus metadatos y estampadas en la imagen.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-09.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
