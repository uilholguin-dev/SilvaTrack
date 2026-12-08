/** D-07 · límite de tamaño del archivo .mbtiles. */
export const LIMITE_BYTES_MBTILES = 2 * 1024 ** 3;

export type FormatoTesela = 'png' | 'jpg' | 'webp';

export type Limites = { oeste: number; sur: number; este: number; norte: number };

export type MetadatosOrtofoto = {
  formato: FormatoTesela;
  minzoom: number | null;
  maxzoom: number | null;
  limites: Limites | null;
};

export type Revision<T> = ({ ok: true } & T) | { ok: false; error: string };

const NO_ES = 'El archivo no es un MBTiles';

/** CA-02.2 · los primeros 16 bytes de un archivo SQLite son «SQLite format 3\0». */
export function revisarEncabezado(primerosBytes: Uint8Array): Revision<{}> {
  const firma = 'SQLite format 3\0';
  const ok = primerosBytes.length >= 16 && [...firma].every((c, i) => primerosBytes[i] === c.charCodeAt(0));
  return ok ? { ok: true } : { ok: false, error: `${NO_ES}: no es una base de datos SQLite.` };
}

/** Deduce el formato por la firma de los bytes de una tesela. */
export function formatoPorFirma(b: Uint8Array | null): FormatoTesela | 'pbf' | null {
  if (!b || b.length < 4) return null;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'webp';
  if (b[0] === 0x1f && b[1] === 0x8b) return 'pbf'; // las teselas vectoriales suelen venir comprimidas con gzip
  return null;
}

function normalizarFormato(valor: string | undefined): FormatoTesela | 'pbf' | null {
  const v = valor?.trim().toLowerCase();
  if (v === 'png' || v === 'webp' || v === 'pbf') return v;
  if (v === 'jpg' || v === 'jpeg') return 'jpg';
  return null;
}

function numero(valor: string | undefined): number | null {
  if (valor === undefined || valor.trim() === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function limites(valor: string | undefined): Limites | null {
  const partes = valor?.split(',').map((p) => Number(p.trim()));
  if (!partes || partes.length !== 4 || partes.some((n) => !Number.isFinite(n))) return null;
  const [oeste, sur, este, norte] = partes as [number, number, number, number];
  return { oeste, sur, este, norte };
}

export type EstructuraMbtiles = {
  /** Nombre de tabla o vista → nombres de sus columnas. */
  tablas: Record<string, string[]>;
  metadata: Record<string, string>;
  totalTeselas: number;
  primeraTesela: Uint8Array | null;
};

/** CA-02.2 y CA-02.3 · revisa que el MBTiles se pueda dibujar como ortofoto. */
export function revisarEstructura(e: EstructuraMbtiles): Revision<MetadatosOrtofoto> {
  const tiles = e.tablas.tiles;
  if (!tiles || !['zoom_level', 'tile_column', 'tile_row', 'tile_data'].every((c) => tiles.includes(c))) {
    return { ok: false, error: `${NO_ES}: le falta la tabla de teselas (tiles).` };
  }
  const metadata = e.tablas.metadata;
  if (!metadata || !['name', 'value'].every((c) => metadata.includes(c))) {
    return { ok: false, error: `${NO_ES}: le falta la tabla metadata.` };
  }
  if (e.totalTeselas === 0) return { ok: false, error: 'El MBTiles no tiene teselas.' };

  const formato = normalizarFormato(e.metadata.format) ?? formatoPorFirma(e.primeraTesela);
  if (formato === 'pbf') {
    return { ok: false, error: 'Este MBTiles es vectorial (pbf). Carga una ortofoto en PNG, JPG o WEBP.' };
  }
  if (!formato) {
    return { ok: false, error: 'No se reconoce el formato de las teselas. Carga una ortofoto en PNG, JPG o WEBP.' };
  }
  return {
    ok: true,
    formato,
    minzoom: numero(e.metadata.minzoom),
    maxzoom: numero(e.metadata.maxzoom),
    limites: limites(e.metadata.bounds),
  };
}

/** CA-02.5 · MBTiles guarda la fila en esquema TMS; los mapas usan XYZ. */
export function filaXYZ(z: number, filaTms: number): number {
  return 2 ** z - 1 - filaTms;
}
