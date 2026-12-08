import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ESTADOS_FLUJO } from '../src/catalogos/estado_flujo';
import { estadoDelIndividuo, resumirIndividuos, textoDesglose, textoTotalArboles } from '../src/panel';

describe('HU-03 · Ver panel (D-05)', () => {
  it('CA-03.1 · 242 individuos se ven como «242 árboles en base» con el desglose por estado', () => {
    const estados = [
      ...Array(180).fill('borrador'),
      ...Array(50).fill('revisado'),
      ...Array(12).fill('exportado'),
    ];
    const r = resumirIndividuos(estados.map((e) => ({ eliminado: false, estado: e })));
    expect(textoTotalArboles(r.total)).toBe('242 árboles en base');
    expect(r.conteos).toEqual({ borrador: 180, revisado: 50, exportado: 12 });
  });

  it('CA-03.2 · un individuo cuenta en el estado de su intervención más reciente', () => {
    expect(
      estadoDelIndividuo([
        { fecha: '2026-11-01', creado: '2026-11-01T10:00:00Z', estado_flujo: 'exportado' },
        { fecha: '2026-12-05', creado: '2026-12-05T09:00:00Z', estado_flujo: 'borrador' },
        { fecha: '2026-12-05', creado: '2026-12-05T08:00:00Z', estado_flujo: 'revisado' },
      ]),
    ).toBe('borrador');
  });

  it('CA-03.3 · un individuo sin intervenciones cuenta como Borrador', () => {
    expect(estadoDelIndividuo([])).toBe('borrador');
    expect(resumirIndividuos([{ eliminado: false, estado: null }]).conteos).toEqual({ borrador: 1 });
  });

  it('CA-03.4 · los individuos eliminados no cuentan ni en el total ni en el desglose', () => {
    const r = resumirIndividuos([
      { eliminado: false, estado: 'revisado' },
      { eliminado: true, estado: 'revisado' },
    ]);
    expect(r.total).toBe(1);
    expect(r.conteos).toEqual({ revisado: 1 });
  });

  it('usa singular para un solo árbol', () => {
    expect(textoTotalArboles(1)).toBe('1 árbol en base');
    expect(textoTotalArboles(0)).toBe('0 árboles en base');
  });
});

describe('HU-03 · Texto del desglose', () => {
  it('CA-03.1 · muestra los estados con árboles, en el orden del catálogo y con su etiqueta', () => {
    expect(textoDesglose({ exportado: 12, borrador: 180, revisado: 50 })).toBe(
      '180 Borrador · 50 Revisado · 12 Exportado al SAU',
    );
    expect(textoDesglose({})).toBe('');
  });

  it('las etiquetas coinciden con specs/catalogos/estado_flujo.csv', () => {
    const csv = readFileSync(new URL('../../../specs/catalogos/estado_flujo.csv', import.meta.url), 'utf8');
    const filas = csv.trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
    expect(ESTADOS_FLUJO.map((e) => [e.codigo, e.etiqueta])).toEqual(filas.map((f) => [f[0], f[1]]));
  });
});
