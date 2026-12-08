# HU-05 · Código automático

**Épica:** E2. Captura del individuo
**Prioridad:** M · **Sprint:** S1 · **Estado:** En revisión (PR)

Como Contratista quiero que cada individuo reciba un código consecutivo (ARB-001) editable para no llevar la cuenta a mano.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Técnico».

## Criterios de aceptación

- CA-05.1 Dado que el último código es ARB-041, cuando creo un individuo, entonces recibe ARB-042.
- CA-05.2 Dado un código editado que ya existe en el proyecto, cuando guardo, entonces se rechaza.
- CA-05.3 Dado un proyecto sin individuos, cuando creo el primero, entonces recibe ARB-001 (D-06).
- CA-05.4 Dado que el último código es ARB-999, cuando creo un individuo, entonces recibe ARB-1000 (D-06).
- CA-05.5 Dado un código editado fuera del formato (ARB-041A), cuando calculo el siguiente, entonces no cuenta para el consecutivo (D-06).
- CA-05.6 Dado un código que solo cambia en mayúsculas o espacios, o que es de un individuo eliminado, cuando guardo, entonces se rechaza como repetido (D-06).

> Alcance de este PR: la lógica del código y su validación. El campo editable en la ficha de captura se conecta con HU-04.

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-05.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
