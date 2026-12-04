# HU-10 · Registrar intervención

**Épica:** E3. Intervenciones
**Prioridad:** M · **Sprint:** S3 · **Estado:** Lista para desarrollo

Como Contratista quiero elegir el tipo de intervención (37 tipos del SAU) y diligenciar solo lo que exige ese tipo.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-10.1 Dado el tipo Tala, entonces no se piden especie ni dendrometría, y sí estado, riesgo, recomendaciones y foto (sección 5).
- CA-10.2 Dado un individuo con intervenciones, cuando abro su ficha, entonces las veo en orden cronológico.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: VAL-01, VAL-06 + matriz de la sección 5

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-10.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
