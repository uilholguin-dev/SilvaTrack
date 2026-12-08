import { describe, expect, it } from 'vitest';
import { codigoRepetido, siguienteCodigo } from '../src/codigo';

describe('HU-05 · Código automático (D-06)', () => {
  it('CA-05.1 · después de ARB-041 sigue ARB-042', () => {
    expect(siguienteCodigo(['ARB-001', 'ARB-041', 'ARB-007'])).toBe('ARB-042');
  });

  it('CA-05.1 · no reutiliza huecos: toma el más alto + 1', () => {
    expect(siguienteCodigo(['ARB-001', 'ARB-003'])).toBe('ARB-004');
  });

  it('CA-05.2 · un código editado que ya existe en el proyecto se rechaza', () => {
    expect(codigoRepetido('ARB-010', ['ARB-009', 'ARB-010'])).toBe(true);
    expect(codigoRepetido('ARB-011', ['ARB-009', 'ARB-010'])).toBe(false);
  });

  it('CA-05.3 · el primer individuo del proyecto recibe ARB-001', () => {
    expect(siguienteCodigo([])).toBe('ARB-001');
  });

  it('CA-05.4 · después de ARB-999 sigue ARB-1000', () => {
    expect(siguienteCodigo(['ARB-999'])).toBe('ARB-1000');
    expect(siguienteCodigo(['ARB-1000', 'ARB-999'])).toBe('ARB-1001');
  });

  it('CA-05.5 · los códigos fuera del formato no cuentan para el consecutivo', () => {
    expect(siguienteCodigo(['ARB-041', 'ARB-041A', 'ARB-90', 'Palma 3'])).toBe('ARB-042');
  });

  it('CA-05.6 · se rechaza un código que solo cambia en mayúsculas o espacios', () => {
    expect(codigoRepetido(' arb-042 ', ['ARB-042'])).toBe(true);
    expect(codigoRepetido('ARB - 042', ['ARB-042'])).toBe(true);
  });
});
