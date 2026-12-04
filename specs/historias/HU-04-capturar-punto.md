# HU-04 · Capturar punto

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S1 · **Estado:** Lista para desarrollo

Como Contratista quiero marcar el árbol con el GPS para ubicarlo sin digitar coordenadas.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-04.1 Dado un GPS con precisión de 10 m o menos, cuando pulso Capturar punto, entonces se guardan la latitud, la longitud, la precisión y la hora.
- CA-04.2 Dado una precisión peor que 10 m, cuando capturo, entonces se pide confirmar o ajustar el punto en el mapa.
- CA-04.3 Dado un punto a menos de 1 m de otro individuo del proyecto, cuando guardo, entonces se avisa de un posible duplicado.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: RNF-04

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-04.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
