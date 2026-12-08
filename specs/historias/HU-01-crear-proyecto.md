# HU-01 · Crear proyecto

**Épica:** E1. Proyectos y mapa sin conexión
**Prioridad:** M · **Sprint:** S1 · **Estado:** En revisión (PR)

Como Contratista quiero crear un proyecto con nombre, contrato, municipio y plantilla para organizar el inventario por contrato.

> En la v1 hay un solo rol: el Contratista (decisión D-03). El texto original decía «Como Administrador».

## Criterios de aceptación

- CA-01.1 Dado un nombre vacío, cuando pulso Crear, entonces la app no guarda y marca el campo.
- CA-01.2 Dado un contrato que ya existe en otro proyecto activo, cuando guardo, entonces se pide confirmación.
- CA-01.3 Dado un proyecto creado, cuando vuelvo al Panel, entonces aparece con 0 individuos.
- CA-01.4 Dado un nombre que ya usa otro proyecto del Contratista (sin importar mayúsculas ni espacios), cuando guardo, entonces se rechaza y se marca el campo (regla `nombre único` de la sección 4; en la v1 la organización es el Contratista).

## Datos y reglas

- Contrato: `specs/CONTRATO.md` (secciones 4, 5 y 11)
- Reglas: —

## Definition of Done

- [ ] Cada CA tiene una prueba automática con su ID en el nombre (`CA-01.x`) y pasa en CI
- [ ] La spec se actualizó primero si algo cambió
- [ ] `openapi.yaml` y los esquemas Zod están al día
- [ ] Probado en un Android de gama baja en modo avión
- [ ] CHANGELOG actualizado
