import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { defaultDatabaseDirectory, openDatabaseAsync } from 'expo-sqlite';
import type { AlmacenTeselas, FuenteMbtiles, LectorMbtiles, Tesela } from './importar';

const NOMBRE_COPIA = 'importacion.mbtiles';
const LOTE = 200;

const comoUri = (ruta: string) => (ruta.startsWith('file://') ? ruta : `file://${ruta}`);

/** El .mbtiles elegido con el selector de archivos del sistema. */
export function fuenteDesdeArchivo(archivo: File): FuenteMbtiles {
  const copia = new File(comoUri(String(defaultDatabaseDirectory)), NOMBRE_COPIA);
  return {
    tamano: archivo.size,
    async leerEncabezado() {
      const h = archivo.open(FileMode.ReadOnly);
      try {
        return await h.readBytes(16);
      } finally {
        h.close();
      }
    },
    async abrir() {
      if (copia.exists) copia.delete();
      await archivo.copy(copia);
      const db = await openDatabaseAsync(NOMBRE_COPIA, { useNewConnection: true });
      return lectorSqlite(db);
    },
    async descartar() {
      if (copia.exists) copia.delete();
    },
  };
}

type Db = Awaited<ReturnType<typeof openDatabaseAsync>>;

function lectorSqlite(db: Db): LectorMbtiles {
  return {
    async tablas() {
      const nombres = await db.getAllAsync<{ name: string }>(
        "select name from sqlite_master where type in ('table','view')",
      );
      const tablas: Record<string, string[]> = {};
      for (const { name } of nombres) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) continue;
        const cols = await db.getAllAsync<{ name: string }>(`pragma table_info(${name})`);
        tablas[name] = cols.map((c) => c.name);
      }
      return tablas;
    },
    async metadata() {
      const filas = await db.getAllAsync<{ name: string; value: string }>('select name, value from metadata');
      return Object.fromEntries(filas.map((f) => [f.name, String(f.value)]));
    },
    async totalTeselas() {
      return (await db.getFirstAsync<{ n: number }>('select count(*) as n from tiles'))?.n ?? 0;
    },
    async primeraTesela() {
      return (await db.getFirstAsync<{ d: Uint8Array }>('select tile_data as d from tiles limit 1'))?.d ?? null;
    },
    async recorrer(alRecibir: (t: Tesela) => Promise<void>) {
      // Paginación por clave (z, x, y): no se degrada con millones de teselas como OFFSET.
      let ultima: [number, number, number] = [-1, -1, -1];
      for (;;) {
        const filas = await db.getAllAsync<{ z: number; x: number; y: number; d: Uint8Array }>(
          `select zoom_level as z, tile_column as x, tile_row as y, tile_data as d from tiles
            where (zoom_level, tile_column, tile_row) > (?, ?, ?)
            order by zoom_level, tile_column, tile_row limit ${LOTE}`,
          ...ultima,
        );
        for (const f of filas) await alRecibir({ z: f.z, x: f.x, filaTms: f.y, datos: f.d });
        const fin = filas[filas.length - 1];
        if (!fin || filas.length < LOTE) return;
        ultima = [fin.z, fin.x, fin.y];
      }
    },
    async cerrar() {
      await db.closeAsync();
    },
  };
}

/** Teselas en la carpeta de documentos de la app (rutas relativas a ella). */
export class AlmacenTeselasExpo implements AlmacenTeselas {
  private carpetasCreadas = new Set<string>();

  async escribir(ruta: string, datos: Uint8Array | string): Promise<void> {
    const corte = ruta.lastIndexOf('/');
    const carpeta = ruta.slice(0, corte);
    if (!this.carpetasCreadas.has(carpeta)) {
      new Directory(Paths.document, carpeta).create({ intermediates: true, idempotent: true });
      this.carpetasCreadas.add(carpeta);
    }
    const archivo = new File(Paths.document, ruta);
    archivo.create({ overwrite: true });
    await archivo.write(datos);
  }

  async borrarCarpeta(ruta: string): Promise<void> {
    const d = new Directory(Paths.document, ruta);
    if (d.exists) d.delete();
  }
}

/** Ruta absoluta (sin file://) para `<LocalTile pathTemplate>` en Android. */
export function plantillaTeselas(ref: string, formato: string): string {
  const base = new Directory(Paths.document, ref).uri.replace(/^file:\/\//, '').replace(/\/$/, '');
  return `${base}/{z}/{x}/{y}.${formato}`;
}

export function leerMetadatos(ref: string): unknown {
  const f = new File(Paths.document, ref, 'metadata.json');
  return f.exists ? JSON.parse(f.textSync()) : null;
}
