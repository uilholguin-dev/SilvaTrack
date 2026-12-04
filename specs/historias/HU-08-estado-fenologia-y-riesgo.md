# HU-08 · Estado, fenología y riesgo

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S2 · **Estado:** Lista para desarrollo

Como Contratista quiero marcar el estado, la fenología (florecido, fructificado, defoliado), el riesgo, los agentes y síntomas de daño y las recomendaciones usando los catálogos del SAU.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-08.1 Dado cada catálogo, entonces sus opciones son las mismas del SAU (sección 4).

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-08.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
