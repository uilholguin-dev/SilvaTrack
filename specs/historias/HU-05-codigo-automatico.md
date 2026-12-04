# HU-05 · Código automático

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S1 · **Estado:** Lista para desarrollo

Como Contratista quiero que cada individuo reciba un código consecutivo (ARB-001) editable para no llevar la cuenta a mano.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-05.1 Dado que el último código es ARB-041, cuando creo un individuo, entonces recibe ARB-042.
- CA-05.2 Dado un código editado que ya existe en el proyecto, cuando guardo, entonces se rechaza.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-05.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
