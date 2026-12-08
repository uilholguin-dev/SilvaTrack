import { describe, expect, it } from 'vitest';
import { proponerCodigo, revisarCodigo } from '../src/individuos/codigo';
import { AlmacenEnMemoria } from '../src/memoria';

const P = '0193a7c2-6b1e-7c3a-9f00-000000000001';

describe('HU-05 · Código automático', () => {
  it('CA-05.1 · si el último es ARB-041, el nuevo individuo recibe ARB-042', async () => {
    const almacen = new AlmacenEnMemoria();
    almacen.agregarIndividuo(P, 'ARB-040');
    almacen.agregarIndividuo(P, 'ARB-041');
    expect(await proponerCodigo(almacen, P)).toBe('ARB-042');
  });

  it('CA-05.3 · el primer individuo del proyecto recibe ARB-001', async () => {
    expect(await proponerCodigo(new AlmacenEnMemoria(), P)).toBe('ARB-001');
  });

  it('CA-05.2 y CA-05.6 · rechaza un código repetido, también de un individuo eliminado', async () => {
    const almacen = new AlmacenEnMemoria();
    almacen.agregarIndividuo(P, 'ARB-010');
    almacen.agregarIndividuo(P, 'ARB-011', { eliminado: true });
    expect(await revisarCodigo(almacen, P, 'arb-010')).toEqual({ ok: false, error: 'El código ARB-010 ya existe en el proyecto' });
    expect((await revisarCodigo(almacen, P, 'ARB-011')).ok).toBe(false);
    expect(await revisarCodigo(almacen, P, 'ARB-012')).toEqual({ ok: true, codigo: 'ARB-012' });
  });

  it('el código no puede quedar vacío', async () => {
    expect((await revisarCodigo(new AlmacenEnMemoria(), P, '  ')).ok).toBe(false);
  });

  it('los códigos de otro proyecto no cuentan', async () => {
    const almacen = new AlmacenEnMemoria();
    almacen.agregarIndividuo('otro', 'ARB-050');
    expect(await proponerCodigo(almacen, P)).toBe('ARB-001');
    expect((await revisarCodigo(almacen, P, 'ARB-050')).ok).toBe(true);
  });
});
