import { describe, expect, it } from 'vitest';
import { capturarIndividuo } from '../src/individuos/capturar';
import { AlmacenEnMemoria } from '../src/memoria';
import { cargarPanel } from '../src/proyectos/panel';

const P = '0193a7c2-6b1e-7c3a-9f00-000000000001';
let n = 0;
const nuevoId = () => `0193a7c2-6b1e-7c3a-9f00-${String(100 + ++n).padStart(12, '0')}`;
const punto = { lat: 6.2442, lng: -75.5812, precision_m: 4.5, capturado_en: '2026-12-08T15:30:00.000Z' };

async function base() {
  const db = new AlmacenEnMemoria();
  await db.insertar({
    id: P, nombre: 'Comuna 11', contrato: 'CT-1', municipio: 'medellin', comuna: null,
    plantilla: 'estandar', fecha_inicio_contrato: '2026-12-01',
  });
  return db;
}

describe('HU-04 · Capturar punto', () => {
  it('CA-04.1 · con precisión de 10 m o menos guarda latitud, longitud, precisión y hora', async () => {
    const db = await base();
    const r = await capturarIndividuo(db, P, punto, 'ARB-001', { nuevoId });
    expect(r.tipo).toBe('creado');
    const [ind] = await db.puntosDelProyecto(P);
    expect(ind).toMatchObject({ codigo: 'ARB-001', ...punto });
    expect((await cargarPanel(db))[0]?.total_individuos).toBe(1);
  });

  it('CA-04.2 · con precisión peor que 10 m pide confirmar y no guarda', async () => {
    const db = await base();
    const r = await capturarIndividuo(db, P, { ...punto, precision_m: 18 }, 'ARB-001', { nuevoId });
    expect(r).toEqual({ tipo: 'confirmar_precision', precision_m: 18 });
    expect(await db.puntosDelProyecto(P)).toHaveLength(0);
  });

  it('CA-04.2 · si el Contratista confirma o ajustó el punto en el mapa, lo guarda', async () => {
    const db = await base();
    const r = await capturarIndividuo(db, P, { ...punto, precision_m: 18 }, 'ARB-001', { nuevoId, precisionConfirmada: true });
    expect(r.tipo).toBe('creado');
  });

  it('CA-04.3 · a menos de 1 m de otro individuo avisa de posible duplicado', async () => {
    const db = await base();
    await capturarIndividuo(db, P, punto, 'ARB-001', { nuevoId });
    const r = await capturarIndividuo(db, P, { ...punto, lat: punto.lat + 0.000005 }, 'ARB-002', { nuevoId });
    expect(r).toEqual({ tipo: 'posible_duplicado', codigos: ['ARB-001'] });
    const ok = await capturarIndividuo(db, P, { ...punto, lat: punto.lat + 0.000005 }, 'ARB-002', { nuevoId, duplicadoConfirmado: true });
    expect(ok.tipo).toBe('creado');
  });

  it('HU-05 · rechaza un código repetido antes de guardar', async () => {
    const db = await base();
    await capturarIndividuo(db, P, punto, 'ARB-001', { nuevoId });
    const r = await capturarIndividuo(db, P, { ...punto, lat: punto.lat + 0.001 }, 'arb-001', { nuevoId });
    expect(r).toEqual({ tipo: 'codigo_invalido', error: 'El código ARB-001 ya existe en el proyecto' });
  });
});
