# ADR 0001 · TypeScript de punta a punta

- **Estado:** Aceptada (2026-12-03, D-01)
- **Contexto:** Un solo desarrollador construye la app móvil, la API y el panel web. Las reglas de validación del SAU deben aplicarse igual en el celular (sin conexión) y en el servidor.
- **Decisión:** Todo el sistema en TypeScript estricto, en un monorepo pnpm + Turborepo, con un paquete `@silvatrack/shared` que contiene los esquemas Zod y las reglas.
- **Alternativas:** Flutter (Dart) para la app y Node para la API: obligaría a duplicar reglas en dos lenguajes.
- **Consecuencias:** Un solo lenguaje y un solo lugar para las reglas (VAL-07). Dependencia del ecosistema React Native.
