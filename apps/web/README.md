# apps/web · Panel web + API /api/v1 (Next.js)

Se inicializa en el sprint S1:

```bash
pnpm create next-app@latest . --ts --app --eslint --tailwind
pnpm add @supabase/supabase-js drizzle-orm postgres zod @vis.gl/react-google-maps @silvatrack/shared
```

Rutas de la API: `app/api/v1/**/route.ts`, según `specs/api/openapi.yaml` y `specs/CONTRATO.md` §12.
