import { describe, expect, it } from 'vitest';
import { aIso, deIso, fechaLegible } from '../src/ui/fechas';

describe('Fechas del formulario', () => {
  it('convierte la fecha elegida al formato AAAA-MM-DD del contrato, sin desfase de zona horaria', () => {
    expect(aIso(new Date(2026, 11, 8, 23, 30))).toBe('2026-12-08');
    expect(aIso(deIso('2026-01-05'))).toBe('2026-01-05');
  });
  it('la muestra legible en español', () => {
    expect(fechaLegible('2026-12-08')).toBe('8 dic 2026');
  });
});
