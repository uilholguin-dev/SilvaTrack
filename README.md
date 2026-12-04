# SilvaTrack

App móvil sin conexión para el inventario y seguimiento del arbolado urbano, compatible con el **SAU (Sistema de Árbol Urbano)** de Medellín y el Área Metropolitana del Valle de Aburrá.

> Proyecto **Spec-Driven Development**: la especificación manda. Lee primero [`specs/CONTRATO.md`](specs/CONTRATO.md).

## Qué mejora frente al SAU

- Captura en campo **sin conexión**, con GPS y mapa (Google Maps con señal, ortofoto MBTiles sin señal).
- Validación al guardar con las reglas de la Guía SAU 2025.
- DAP calculado automáticamente para árboles de varios tallos.
- Revisión en lista y mapa, y exportes compatibles con el SAU (xlsx, CSV, GeoJSON, Shapefile).

## Estructura

```
specs/        contrato, historias (HU-01..19), API, datos, reglas y catálogos
docs/         ADR, glosario y manuales
apps/mobile   app Expo (React Native)          ← se inicializa en el sprint S1
apps/web      panel + API /api/v1 en Next.js   ← se inicializa en el sprint S1
packages/shared  esquemas Zod, reglas y cálculos compartidos
```

## Stack (decisión D-01)

TypeScript · pnpm + Turborepo · Expo · Next.js en Vercel · Supabase (Postgres + PostGIS, Auth, Storage) · Drizzle ORM · Zod · Vitest.

## Empezar

```bash
corepack enable
pnpm install
pnpm test        # corre las pruebas de packages/shared (CA-07.x, VAL-xx)
```

## Estado

Fase 0 (bases). Ver el plan en `specs/CONTRATO.md` §8.
