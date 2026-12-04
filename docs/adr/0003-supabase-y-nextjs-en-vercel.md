# ADR 0003 · Supabase como backend y Next.js en Vercel para la API

- **Estado:** Aceptada (2026-12-03, D-01)
- **Contexto:** Se necesitan Postgres con datos espaciales, autenticación, almacenamiento de fotos y una API, sin administrar servidores.
- **Decisión:** Supabase (Postgres + PostGIS, Auth, Storage) y una API REST en route handlers de Next.js desplegada en Vercel junto con el panel web.
- **Alternativas:** VPS propio (Hostinger) con Postgres; Fastify como servicio aparte.
- **Consecuencias:** Un solo despliegue web. Costos a prever: Vercel Hobby es solo para uso no comercial (Pro ~20 USD/mes) y el plan gratuito de Supabase pausa proyectos inactivos.
