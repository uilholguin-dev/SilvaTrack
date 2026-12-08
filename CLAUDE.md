# Reglas para agentes (Claude Code) en SilvaTrack

Este repositorio sigue **Spec-Driven Development**. Antes de escribir código:

1. Lee `specs/CONTRATO.md` y la historia que vas a implementar en `specs/historias/HU-xx-*.md`.
2. Escribe primero las pruebas de cada criterio de aceptación. Nombra cada prueba con su ID (`CA-07.1 …`) y comprueba que falla.
3. Implementa lo mínimo para que pasen. No agregues funcionalidad fuera de la historia.
4. **No inventes** campos, catálogos, endpoints ni reglas. Si faltan, propón el cambio en `specs/` y detente a pedir aprobación.
5. La validación vive en `packages/shared` (Zod) y se usa igual en la app, la API y la web (VAL-07).
6. El contrato de la API es `specs/api/openapi.yaml`. Si cambias una ruta, actualízalo en el mismo PR.
7. Antes de abrir un PR: `pnpm lint && pnpm typecheck && pnpm test`.
8. Commits: Conventional Commits con la historia, por ejemplo `feat(HU-07): calcula DAP equivalente`.
9. Nunca subas claves (`.env`, API keys de Google, llaves de Supabase). Van en los secretos de EAS y en Vercel.

## Decisiones cerradas (no cambiar sin un ADR)

- D-01 Stack: Expo + Next.js en Vercel + Supabase, todo en TypeScript.
- D-02 Mapas: Google Maps con señal y MBTiles sin señal; comuna y barrio por PostGIS (sin Geocoding API).
- D-03 v1 con un solo rol: el Contratista. Flujo: borrador → revisado → exportado.
- D-04 Flujo: spec → prueba en rojo → código → PR → CI → vista previa → merge → release.
- D-05 Estado del individuo en el Panel = `estado_flujo` de su intervención más reciente; sin intervenciones = Borrador; eliminados no cuentan.
- D-07 Ortofoto: MBTiles ráster (PNG/JPG/WEBP) ≤ 2 GB, extraída a `tiles/{proyecto}/{z}/{x}/{y}.{formato}` + `metadata.json`; `mbtiles_ref` = esa carpeta.
- D-06 Código `ARB-` + 3 o más dígitos; siguiente = máximo + 1 sin reutilizar huecos; unicidad sin mayúsculas ni espacios, incluye eliminados.

## Idioma

El código, los identificadores de dominio y los mensajes al usuario van en español (`individuo`, `intervencion`, `altura_total_m`). Los nombres técnicos genéricos pueden ir en inglés.
