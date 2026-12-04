# HU-11 · Validar al guardar

**Épica:** E4. Validación
**Prioridad:** M · **Sprint:** S2 · **Estado:** Lista para desarrollo

Como Contratista quiero que la app no permita enviar un registro incompleto para no recibir devoluciones.

## Criterios de aceptación

- CA-11.1 Dado un campo obligatorio vacío, cuando pulso Finalizar registro, entonces se señala el campo y el registro sigue en Borrador.
- CA-11.2 Dado un valor fuera de rango (por ejemplo, una altura mayor de 60 m), entonces se pide confirmarlo.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: VAL-01 a VAL-07

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-11.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
