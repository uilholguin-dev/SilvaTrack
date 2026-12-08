import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Esquema local (espejo de specs/datos/schema.sql). Cada historia agrega su migración.
 * v1 · HU-01: proyecto, e individuo con lo mínimo para contar árboles (HU-04 completa sus columnas).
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
