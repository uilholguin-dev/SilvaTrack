# apps/mobile · App Expo

App de campo de SilvaTrack (Expo SDK 58, Expo Router, SQLite local). Arrancó en el sprint S1.

## Correr la app

```bash
pnpm install
cd apps/mobile
pnpm start          # abre Expo; escanea el QR con Expo Go o usa un build de desarrollo
pnpm test           # pruebas de las historias (vitest)
pnpm typecheck
```

## Estructura

- `src/app/` · pantallas (Expo Router). `index.tsx` es el Panel forestal y `proyecto/nuevo.tsx` crea un proyecto (HU-01).
- `src/proyectos/` · lógica de proyectos sin React: `crearProyecto`, `cargarPanel` y los repositorios (SQLite y memoria).
- `src/db/migraciones.ts` · esquema local. Cada historia agrega su migración al final de la lista.
- `test/` · una prueba por criterio de aceptación, con su ID en el nombre (`CA-01.1 …`).

Las reglas y validaciones viven en `@silvatrack/shared` (VAL-07) y se usan igual en la app, la API y la web.

Pantallas: ver `specs/CONTRATO.md` §13. Mapa: §14 (Google Maps + MBTiles con `<LocalTile>`).
