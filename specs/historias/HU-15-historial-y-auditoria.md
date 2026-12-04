# HU-15 · Historial y auditoría

**Épica:** E6. Revisión (v1: solo el contratista)
**Prioridad:** M · **Sprint:** S3 · **Estado:** Lista para desarrollo

Como Contratista quiero ver quién cambió qué y cuándo en cada registro.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Funcionario».

## Criterios de aceptación

- CA-15.1 Dado cualquier cambio de estado o de dato, entonces queda en el historial con usuario, fecha, valor anterior y valor nuevo.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-15.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
