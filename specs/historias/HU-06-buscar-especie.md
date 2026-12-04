# HU-06 · Buscar especie

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S2 · **Estado:** Lista para desarrollo

Como Contratista quiero escribir parte del nombre común o científico y elegir la especie para registrarla sin errores.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-06.1 Dado el texto «guaya», cuando escribo, entonces aparecen las especies que coinciden en menos de 300 ms, sin conexión.
- CA-06.2 Dado una especie elegida, entonces se llenan solos la familia, el nombre común y la procedencia.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-06.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
