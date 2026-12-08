import { describe, expect, it } from 'vitest';
import { crearProyecto } from '../src/proyectos/crearProyecto';
import { cargarPanel } from '../src/proyectos/panel';
import { AlmacenEnMemoria } from '../src/memoria';

const entrada = { nombre: 'Comuna 11', contrato: 'CT-1', municipio: 'medellin', fecha_inicio_contrato: '2026-12-01' };

async function proyectoCon(almacen: AlmacenEnMemoria) {
  const r = await crearProyecto(almacen, entrada, { nuevoId: () => '0193a7c2-6b1e-7c3a-9f00-000000000001' });
  if (r.tipo !== 'creado') throw new Error('no se creó');
  return r.proyecto.id;
}

describe('HU-03 · Ver panel', () => {
  it('CA-03.1 · un proyecto con 242 individuos muestra el total y el desglose por estado', async () => {
    const almacen = new AlmacenEnMemoria();
    const id = await proyectoCon(almacen);
    for (let i = 1; i <= 242; i++) {
      const estado = i <= 180 ? 'borrador' : i <= 230 ? 'revisado' : 'exportado';
      almacen.agregarIndividuo(id, `ARB-${String(i).padStart(3, '0')}`, {
        intervenciones: [{ fecha: '2026-12-02', creado: '2026-12-02T10:00:00Z', estado_flujo: estado }],
      });
    }
    const [p] = await cargarPanel(almacen);
    expect(p?.total_individuos).toBe(242);
    expect(p?.conteos).toEqual({ borrador: 180, revisado: 50, exportado: 12 });
  });

  it('CA-03.2, CA-03.3 y CA-03.4 · intervención más reciente, sin intervenciones = Borrador, eliminados fuera', async () => {
    const almacen = new AlmacenEnMemoria();
    const id = await proyectoCon(almacen);
    almacen.agregarIndividuo(id, 'ARB-001', {
      intervenciones: [
        { fecha: '2026-11-01', creado: '2026-11-01T10:00:00Z', estado_flujo: 'exportado' },
        { fecha: '2026-12-05', creado: '2026-12-05T10:00:00Z', estado_flujo: 'revisado' },
      ],
    });
    almacen.agregarIndividuo(id, 'ARB-002');
    almacen.agregarIndividuo(id, 'ARB-003', { eliminado: true });
    const [p] = await cargarPanel(almacen);
    expect(p?.total_individuos).toBe(2);
    expect(p?.conteos).toEqual({ revisado: 1, borrador: 1 });
  });
});
