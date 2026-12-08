import { filaXYZ, LIMITE_BYTES_MBTILES, revisarEncabezado, revisarEstructura, type MetadatosOrtofoto } from './mbtiles';

export type Tesela = { z: number; x: number; filaTms: number; datos: Uint8Array };

export interface LectorMbtiles {
  tablas(): Promise<Record<string, string[]>>;
  metadata(): Promise<Record<string, string>>;
  totalTeselas(): Promise<number>;
  primeraTesela(): Promise<Uint8Array | null>;
  recorrer(alRecibir: (t: Tesela) => Promise<void>): Promise<void>;
  cerrar(): Promise<void>;
}

/** El archivo elegido por el usuario. */
export interface FuenteMbtiles {
  tamano: number;
  leerEncabezado(): Promise<Uint8Array>;
  /** Abre el MBTiles (en la app: lo copia a la carpeta de bases de datos y lo abre con SQLite). */
  abrir(): Promise<LectorMbtiles>;
  /** Borra la copia temporal del .mbtiles (D-07). */
  descartar(): Promise<void>;
}

export interface AlmacenTeselas {
  escribir(ruta: string, datos: Uint8Array | string): Promise<void>;
  borrarCarpeta(ruta: string): Promise<void>;
}

export type ResultadoImportacion =
  | { ok: true; ref: string; teselas: number; metadatos: MetadatosOrtofoto }
  | { ok: false; error: string };

/**
 * HU-02 · revisa el .mbtiles y lo extrae a `{carpeta}/{z}/{x}/{y}.{formato}` con un metadata.json (D-07).
 * `alAvanzar` recibe cuántas teselas van y el total.
 */
export async function importarOrtofoto(
  fuente: FuenteMbtiles,
  almacen: AlmacenTeselas,
  carpeta: string,
  alAvanzar?: (hechas: number, total: number) => void,
): Promise<ResultadoImportacion> {
  if (fuente.tamano > LIMITE_BYTES_MBTILES) {
    return { ok: false, error: 'El archivo pesa más de 2 GB. Exporta una zona más pequeña o con menos niveles de zoom.' };
  }
  const encabezado = revisarEncabezado(await fuente.leerEncabezado());
  if (!encabezado.ok) return encabezado;

  let lector: LectorMbtiles | undefined;
  let escribio = false;
  try {
    lector = await fuente.abrir();
    const revision = revisarEstructura({
      tablas: await lector.tablas(),
      metadata: await lector.metadata(),
      totalTeselas: await lector.totalTeselas(),
      primeraTesela: await lector.primeraTesela(),
    });
    if (!revision.ok) return revision;

    const { ok: _ok, ...metadatos } = revision;
    const total = await lector.totalTeselas();
    let hechas = 0;
    escribio = true;
    await lector.recorrer(async (t) => {
      await almacen.escribir(`${carpeta}/${t.z}/${t.x}/${filaXYZ(t.z, t.filaTms)}.${metadatos.formato}`, t.datos);
      hechas++;
      if (alAvanzar && (hechas % 200 === 0 || hechas === total)) alAvanzar(hechas, total);
    });
    await almacen.escribir(`${carpeta}/metadata.json`, JSON.stringify(metadatos));
    return { ok: true, ref: carpeta, teselas: hechas, metadatos };
  } catch (e) {
    if (escribio) await almacen.borrarCarpeta(carpeta);
    return { ok: false, error: `No se pudo extraer la ortofoto: ${e instanceof Error ? e.message : String(e)}` };
  } finally {
    await lector?.cerrar();
    await fuente.descartar();
  }
}
