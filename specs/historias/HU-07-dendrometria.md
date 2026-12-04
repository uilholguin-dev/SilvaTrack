# HU-07 · Dendrometría

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S2 · **Estado:** Lista para desarrollo

Como Contratista quiero registrar la altura total, la altura de copa, el número de tallos y una CAP por tallo para que el DAP se calcule solo.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-07.1 Dado 1 tallo con CAP de 94,2 cm, cuando guardo, entonces el DAP queda en 30,0 cm (CAP / π).
- CA-07.2 Dado 3 tallos, entonces la app pide 3 CAP y calcula el DAP equivalente como √(Σ DAP²).
- CA-07.3 Dado una altura de copa mayor que la altura total, cuando guardo, entonces se rechaza.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: VAL-02, VAL-03

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-07.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
