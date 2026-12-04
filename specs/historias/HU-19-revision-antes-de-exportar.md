# HU-19 · Revisión antes de exportar

**Épica:** E6. Revisión (v1: solo el contratista)
**Prioridad:** M, v1 · **Sprint:** S4 · **Estado:** Lista para desarrollo

Como Contratista quiero revisar en lista y en mapa todo lo que ingresé, y marcarlo como revisado, para entregar al SAU solo información verificada.

## Criterios de aceptación

- CA-19.1 Dado un registro completo, cuando lo marco Revisado, entonces queda bloqueado para edición, con la fecha y la hora.
- CA-19.2 Dado un registro revisado con un error, cuando lo reabro, entonces la observación es obligatoria y el registro vuelve a Borrador; el cambio queda en la auditoría.
- CA-19.3 Dado un filtro por fecha, tipo de intervención o estado, cuando lo aplico, entonces la lista y el mapa muestran lo mismo.
- CA-19.4 Dado registros revisados y sin revisar, cuando exporto (HU-16), entonces solo salen los revisados.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: VAL-05

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-19.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
