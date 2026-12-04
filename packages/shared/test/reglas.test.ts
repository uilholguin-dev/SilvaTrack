import { describe, expect, it } from 'vitest';
import { camposFaltantes, camposObligatorios, grupoDeTipo } from '../src/reglas';

describe('Sección 5 · Reglas por tipo de intervención', () => {
  it('VAL-01 · las podas usan el grupo poda', () => {
    expect(grupoDeTipo('poda_en_v')).toBe('poda');
    expect(grupoDeTipo('poda_de_aclareo')).toBe('poda');
  });

  it('CA-10.1 · Tala no pide especie ni dendrometría, sí estado, riesgo, recomendaciones y fotos', () => {
    const c = camposObligatorios('tala');
    expect(c).not.toContain('especie');
    expect(c).not.toContain('dap_cm');
    expect(c).toEqual(expect.arrayContaining(['estado_arbol', 'riesgo', 'recomendaciones', 'fotos']));
  });

  it('CA-11.1 · señala los campos obligatorios vacíos', () => {
    const faltan = camposFaltantes('inventario_inicial', { tipo_intervencion: 'inventario_inicial', especie: 'x' });
    expect(faltan).toContain('altura_total_m');
    expect(faltan).not.toContain('especie');
  });
});
