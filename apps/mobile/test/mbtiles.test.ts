import { describe, expect, it } from 'vitest';
import { filaXYZ, LIMITE_BYTES_MBTILES, revisarEncabezado, revisarEstructura } from '../src/mapa/mbtiles';
import { importarOrtofoto, type AlmacenTeselas, type FuenteMbtiles, type Tesela } from '../src/mapa/importar';

const SQLITE = new TextEncoder().encode('SQLite format 3\0');
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);

const tablasOk = {
  tiles: ['zoom_level', 'tile_column', 'tile_row', 'tile_data'],
  metadata: ['name', 'value'],
};

function fuente(o: Partial<{ tamano: number; encabezado: Uint8Array; tablas: Record<string, string[]>; metadata: Record<string, string>; teselas: Tesela[] }> = {}): FuenteMbtiles {
  const teselas = o.teselas ?? [
    { z: 1, x: 0, filaTms: 0, datos: PNG },
    { z: 1, x: 1, filaTms: 1, datos: PNG },
  ];
  return {
    tamano: o.tamano ?? 1024,
    leerEncabezado: async () => o.encabezado ?? SQLITE,
    abrir: async () => ({
      tablas: async () => o.tablas ?? tablasOk,
      metadata: async () => o.metadata ?? { format: 'png', minzoom: '1', maxzoom: '1', bounds: '-75.6,6.2,-75.5,6.3' },
      totalTeselas: async () => teselas.length,
      primeraTesela: async () => teselas[0]?.datos ?? null,
      recorrer: async (alRecibir) => { for (const t of teselas) await alRecibir(t); },
      cerrar: async () => {},
    }),
    descartar: async () => {},
  };
}

class AlmacenFalso implements AlmacenTeselas {
  archivos = new Map<string, Uint8Array | string>();
  borradas: string[] = [];
  async escribir(ruta: string, datos: Uint8Array | string) { this.archivos.set(ruta, datos); }
  async borrarCarpeta(ruta: string) { this.borradas.push(ruta); }
}

describe('HU-02 · Cargar mapa MBTiles', () => {
  it('CA-02.1 · un MBTiles válido se importa y queda listo para verse sin conexión', async () => {
    const almacen = new AlmacenFalso();
    const r = await importarOrtofoto(fuente(), almacen, 'tiles/p1');
    expect(r).toMatchObject({ ok: true, ref: 'tiles/p1', teselas: 2 });
    expect(almacen.archivos.size).toBe(3);
  });

  it('CA-02.2 · un archivo que no es SQLite se rechaza con un mensaje claro', async () => {
    const r = await importarOrtofoto(fuente({ encabezado: new TextEncoder().encode('%PDF-1.7 hola!!!') }), new AlmacenFalso(), 'tiles/p1');
    expect(r).toEqual({ ok: false, error: 'El archivo no es un MBTiles: no es una base de datos SQLite.' });
  });

  it('CA-02.2 · sin las tablas tiles o metadata, o sin teselas, se rechaza', () => {
    expect(revisarEstructura({ tablas: { metadata: ['name', 'value'] }, metadata: {}, totalTeselas: 0, primeraTesela: null })).toEqual({
      ok: false,
      error: 'El archivo no es un MBTiles: le falta la tabla de teselas (tiles).',
    });
    expect(revisarEstructura({ tablas: { tiles: tablasOk.tiles }, metadata: {}, totalTeselas: 3, primeraTesela: PNG })).toEqual({
      ok: false,
      error: 'El archivo no es un MBTiles: le falta la tabla metadata.',
    });
    expect(revisarEstructura({ tablas: tablasOk, metadata: { format: 'png' }, totalTeselas: 0, primeraTesela: null })).toEqual({
      ok: false,
      error: 'El MBTiles no tiene teselas.',
    });
  });

  it('CA-02.2 · un archivo de menos de 16 bytes no es SQLite', () => {
    expect(revisarEncabezado(new Uint8Array([1, 2, 3])).ok).toBe(false);
  });

  it('CA-02.3 · un MBTiles vectorial (pbf) se rechaza', () => {
    const r = revisarEstructura({ tablas: tablasOk, metadata: { format: 'pbf' }, totalTeselas: 5, primeraTesela: PNG });
    expect(r).toEqual({ ok: false, error: 'Este MBTiles es vectorial (pbf). Carga una ortofoto en PNG, JPG o WEBP.' });
  });

  it('CA-02.3 · si metadata no dice el formato, se deduce de la primera tesela; jpeg se guarda como jpg', () => {
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    expect(revisarEstructura({ tablas: tablasOk, metadata: {}, totalTeselas: 1, primeraTesela: jpg })).toMatchObject({ ok: true, formato: 'jpg' });
    expect(revisarEstructura({ tablas: tablasOk, metadata: { format: 'jpeg' }, totalTeselas: 1, primeraTesela: jpg })).toMatchObject({ ok: true, formato: 'jpg' });
  });

  it('CA-02.4 · un archivo de más de 2 GB se rechaza antes de abrirlo', async () => {
    let abierto = false;
    const f = fuente({ tamano: LIMITE_BYTES_MBTILES + 1 });
    const r = await importarOrtofoto({ ...f, abrir: async () => { abierto = true; return f.abrir(); } }, new AlmacenFalso(), 'tiles/p1');
    expect(r).toEqual({ ok: false, error: 'El archivo pesa más de 2 GB. Exporta una zona más pequeña o con menos niveles de zoom.' });
    expect(abierto).toBe(false);
  });

  it('CA-02.5 · invierte la fila Y de TMS a XYZ', () => {
    expect(filaXYZ(0, 0)).toBe(0);
    expect(filaXYZ(1, 0)).toBe(1);
    expect(filaXYZ(1, 1)).toBe(0);
    expect(filaXYZ(18, 0)).toBe(2 ** 18 - 1);
  });

  it('CA-02.5 · guarda cada tesela en {z}/{x}/{y}.{formato} y un metadata.json con formato, zooms y límites', async () => {
    const almacen = new AlmacenFalso();
    await importarOrtofoto(fuente(), almacen, 'tiles/p1');
    expect([...almacen.archivos.keys()].sort()).toEqual(['tiles/p1/1/0/1.png', 'tiles/p1/1/1/0.png', 'tiles/p1/metadata.json']);
    expect(JSON.parse(almacen.archivos.get('tiles/p1/metadata.json') as string)).toEqual({
      formato: 'png',
      minzoom: 1,
      maxzoom: 1,
      limites: { oeste: -75.6, sur: 6.2, este: -75.5, norte: 6.3 },
    });
  });

  it('si la extracción falla, borra lo que alcanzó a escribir y descarta la copia', async () => {
    const almacen = new AlmacenFalso();
    let descartada = false;
    const f = fuente();
    const rota: FuenteMbtiles = {
      ...f,
      descartar: async () => { descartada = true; },
      abrir: async () => ({ ...(await f.abrir()), recorrer: async () => { throw new Error('disco lleno'); } }),
    };
    const r = await importarOrtofoto(rota, almacen, 'tiles/p1');
    expect(r).toEqual({ ok: false, error: 'No se pudo extraer la ortofoto: disco lleno' });
    expect(almacen.borradas).toEqual(['tiles/p1']);
    expect(descartada).toBe(true);
  });
});

describe('HU-02 · Ortofoto de un proyecto ya creado', () => {
  it('CA-02.6 · un proyecto sin ortofoto queda con mbtiles_ref después de cargarla desde el Panel', async () => {
    const { AlmacenEnMemoria } = await import('../src/memoria');
    const { crearProyecto } = await import('../src/proyectos/crearProyecto');
    const { cargarPanel } = await import('../src/proyectos/panel');
    const { cargarOrtofoto } = await import('../src/mapa/cargarOrtofoto');
    const db = new AlmacenEnMemoria();
    const r = await crearProyecto(
      db,
      { nombre: 'Comuna 11', contrato: 'CT-1', municipio: 'medellin', fecha_inicio_contrato: '2026-12-01' },
      { nuevoId: () => '0193a7c2-6b1e-7c3a-9f00-000000000001' },
    );
    if (r.tipo !== 'creado') throw new Error('no se creó');
    expect((await cargarPanel(db))[0]?.mbtiles_ref).toBeNull();

    const res = await cargarOrtofoto(db, r.proyecto.id, fuente(), new AlmacenFalso());
    expect(res.ok).toBe(true);
    expect((await cargarPanel(db))[0]?.mbtiles_ref).toBe(`tiles/${r.proyecto.id}`);
  });
});
