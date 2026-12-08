import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Esquema local (espejo de specs/datos/schema.sql). Cada historia agrega su migración.
 * v1 · HU-01: proyecto, e individuo con lo mínimo para contar árboles (HU-04 completa sus columnas).
 * v4 · HU-04: individuo.lat, lng, precision_m y capturado_en (en el servidor van a geom y precision_m).
 * v3 · HU-02: proyecto.mbtiles_ref, la carpeta de la ortofoto extraída (D-07).
 * v2 · HU-03: intervencion con lo necesario para el estado del Panel (HU-10 completa sus columnas).
 */
const MIGRACIONES: string[] = [
  `create table proyecto (
     id text primary key not null,
     nombre text not null,
     contrato text not null,
     municipio text not null,
     comuna text,
     plantilla text not null default 'estandar',
     fecha_inicio_contrato text not null,
     estado text not null default 'activo' check (estado in ('activo','cerrado')),
     created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
     updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
     version integer not null default 1,
     deleted_at text
   );
   create table individuo (
     id text primary key not null,
     proyecto_id text not null references proyecto(id),
     codigo text not null,
     deleted_at text,
     unique (proyecto_id, codigo)
   );`,
  `create table intervencion (
     id text primary key not null,
     individuo_id text not null references individuo(id),
     tipo_intervencion text not null,
     fecha text not null,
     estado_flujo text not null default 'borrador'
       check (estado_flujo in ('borrador','revisado','exportado','ingreso','vb_interventor','aprobado',
                               'no_aprobado_interventor','no_aprobado_funcionario','eliminado')),
     created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
     deleted_at text
   );
   create index intervencion_individuo on intervencion (individuo_id);
   create index individuo_proyecto on individuo (proyecto_id);`,
  `alter table proyecto add column mbtiles_ref text;`,
  `alter table individuo add column lat real;
   alter table individuo add column lng real;
   alter table individuo add column precision_m real;
   alter table individuo add column capturado_en text;`,
];

export async function migrar(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const actual = fila?.user_version ?? 0;
  for (let v = actual; v < MIGRACIONES.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRACIONES[v]!);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
