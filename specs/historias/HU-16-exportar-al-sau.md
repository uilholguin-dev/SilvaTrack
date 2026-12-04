# HU-16 · Exportar al SAU

**Épica:** E7. Salidas
**Prioridad:** M · **Sprint:** S4 · **Estado:** Lista para desarrollo

Como Contratista quiero exportar lo aprobado en Excel/CSV con las columnas del SAU para cargarlo sin redigitar.

## Criterios de aceptación

- CA-16.1 Dado un proyecto con registros aprobados, cuando exporto, entonces el archivo trae las columnas y los valores de catálogo del SAU.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-16.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
