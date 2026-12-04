-- SilvaTrack · esquema v1.0 (contrato de datos). Fuente: specs/CONTRATO.md §11
create extension if not exists postgis with schema extensions;
create schema if not exists silvatrack;
set search_path = silvatrack, public, extensions;

-- HU-07: DAP equivalente = sqrt(sum((CAP/pi)^2)), redondeado a 1 decimal
create or replace function silvatrack.dap_equivalente(cap numeric[])
returns numeric language sql immutable as $$
  select case when cap is null or cardinality(cap) = 0 then null
         else round(sqrt(sum(power(c / pi(), 2)))::numeric, 1) end
  from unnest(cap) as c
$$;

-- Columnas comunes en todas las tablas:
-- id uuid primary key (UUID v7 generado en el celular), created_at, updated_at timestamptz,
-- version int not null default 1, deleted_at timestamptz, created_by uuid references auth.users

create table catalogo (
  tipo text not null,              -- 'tipo_intervencion', 'tipo_arbol', 'municipio', 'estado_arbol', ...
  codigo text not null,
  etiqueta text not null,
  activo boolean not null default true,
  orden int,
  primary key (tipo, codigo)
);

-- Campos alineados con el módulo "Buscar Especies" del SAU (specs/catalogos/especie.csv)
create extension if not exists pg_trgm with schema extensions;
create table especie (
  id uuid primary key default gen_random_uuid(),
  nombre_cientifico text not null unique,
  nombres_comunes text[] not null default '{}',
  familia text not null,
  habito_crecimiento text,         -- catálogo habito_crecimiento
  tipo_origen text,                -- catálogo tipo_origen
  activo boolean not null default true
);
-- HU-06: búsqueda difusa en el servidor (en el celular la hace SQLite)
create index especie_busqueda_cientifico on especie using gin (lower(nombre_cientifico) gin_trgm_ops);

create table proyecto (
  id uuid primary key, nombre text not null, contrato text not null,
  municipio text not null, comuna text, plantilla text not null default 'estandar',
  fecha_inicio_contrato date not null,
  estado text not null default 'activo' check (estado in ('activo','cerrado')),
  owner_id uuid not null references auth.users,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz
);

create table individuo (
  id uuid primary key,
  proyecto_id uuid not null references proyecto(id),
  codigo text not null,            -- ARB-001
  codigo_sau text,                 -- se llena cuando el SAU asigna código
  especie_id uuid references especie(id),
  tipo_arbol text, estado_madurez text, ubicacion text, localizacion text,
  geom geography(Point, 4326) not null,
  precision_m numeric(6,2),
  dado_de_baja boolean not null default false,  -- talado o retirado (VAL-06)
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz,
  unique (proyecto_id, codigo)
);
create index individuo_geom on individuo using gist (geom);

create table intervencion (
  id uuid primary key,
  individuo_id uuid not null references individuo(id),
  tipo_intervencion text not null,
  intervenciones_secundarias text[] not null default '{}',
  fecha date not null,
  operador text,
  estado_flujo text not null default 'borrador'
    check (estado_flujo in ('borrador','revisado','exportado',
                            'ingreso','vb_interventor','aprobado',
                            'no_aprobado_interventor','no_aprobado_funcionario','eliminado')),
  observacion text,
  revisado_por uuid references auth.users, revisado_en timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz
);
create index intervencion_estado on intervencion (estado_flujo, fecha desc);

create table medicion (
  intervencion_id uuid primary key references intervencion(id),
  altura_total_m numeric(5,2) check (altura_total_m > 0 and altura_total_m <= 60),
  altura_copa_m numeric(5,2),
  diametro_copa_m numeric(5,2),
  n_tallos int check (n_tallos between 1 and 50),
  cap_cm numeric(7,2)[] not null default '{}',
  dap_cm numeric(7,2) generated always as (silvatrack.dap_equivalente(cap_cm)) stored,
  check (altura_copa_m is null or altura_copa_m <= altura_total_m)
);

create table condicion (
  intervencion_id uuid primary key references intervencion(id),
  estado_arbol text, riesgo text, entorno text,
  florecido boolean, fructificado boolean, defoliado boolean,
  agentes_dano text[] not null default '{}',
  sintomas_dano text[] not null default '{}',
  recomendaciones text[] not null default '{}'
);

create table foto (
  id uuid primary key,
  intervencion_id uuid not null references intervencion(id),
  storage_path text,               -- null hasta que se sube
  sha256 text not null unique,
  tomada_en timestamptz not null,
  geom geography(Point, 4326)
);

create table auditoria (
  id bigint generated always as identity primary key,
  entidad text not null, entidad_id uuid not null, accion text not null,
  usuario_id uuid, antes jsonb, despues jsonb,
  ocurrido_en timestamptz not null default now()
);

create table cambio_sync (          -- registro para pull incremental
  cursor bigint generated always as identity primary key,
  proyecto_id uuid not null, entidad text not null, entidad_id uuid not null,
  version int not null, ocurrido_en timestamptz not null default now()
);
