import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  MUNICIPIOS,
  proyectosConMismoContrato,
  validarProyectoNuevo,
} from '../src/proyecto';

const valido = {
  id: '0193a7c2-6b1e-7c3a-9f00-000000000001',
  nombre: 'Arbolado Comuna 11',
  contrato: 'CT-2026-045',
  municipio: 'medellin',
  fecha_inicio_contrato: '2026-12-01',
};

describe('HU-01 · Datos de un proyecto nuevo', () => {
  it('CA-01.1 · un nombre vacío no es válido y se marca el campo nombre', () => {
    const r = validarProyectoNuevo({ ...valido, nombre: '   ' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errores)).toEqual(['nombre']);
  });

  it('acepta un proyecto completo y pone la plantilla estándar por defecto', () => {
    const r = validarProyectoNuevo(valido);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.datos.plantilla).toBe('estandar');
      expect(r.datos.comuna).toBeNull();
    }
  });

  it('el contrato, el municipio del catálogo y la fecha de inicio son obligatorios (openapi ProyectoNuevo)', () => {
    const r = validarProyectoNuevo({ ...valido, contrato: '', municipio: 'bogota', fecha_inicio_contrato: '' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errores).sort()).toEqual(['contrato', 'fecha_inicio_contrato', 'municipio']);
  });

  it('CA-01.2 · encuentra los proyectos activos con el mismo contrato, sin importar espacios ni mayúsculas', () => {
    const existentes = [
      { id: 'a', nombre: 'Robledo', contrato: 'CT-2026-045', estado: 'activo' as const },
      { id: 'b', nombre: 'Belén', contrato: 'ct-2026-045 ', estado: 'cerrado' as const },
      { id: 'c', nombre: 'Laureles', contrato: 'CT-2026-099', estado: 'activo' as const },
    ];
    expect(proyectosConMismoContrato(' ct-2026-045', existentes).map((p) => p.id)).toEqual(['a']);
  });

  it('el catálogo de municipios coincide con specs/catalogos/municipio.csv', () => {
    const csv = readFileSync(new URL('../../../specs/catalogos/municipio.csv', import.meta.url), 'utf8');
    const codigos = csv.trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[0]);
    expect(MUNICIPIOS.map((m) => m.codigo)).toEqual(codigos);
  });
});

describe('HU-01 · Nombre único (CA-01.4)', () => {
  it('compara sin mayúsculas ni espacios de más', async () => {
    const { nombreRepetido } = await import('../src/proyecto');
    expect(nombreRepetido(' arbolado  COMUNA 11', [{ nombre: 'Arbolado Comuna 11' }])).toBe(true);
    expect(nombreRepetido('Arbolado Comuna 12', [{ nombre: 'Arbolado Comuna 11' }])).toBe(false);
  });
});
