import { describe, expect, it } from 'vitest';
import { dapEquivalente, MedicionSchema, requiereConfirmacionAltura } from '../src/dendrometria';

describe('HU-07 · Dendrometría', () => {
  it('CA-07.1 · 1 tallo con CAP 94,2 cm da DAP 30,0 cm', () => {
    expect(dapEquivalente([94.2])).toBe(30.0);
  });

  it('CA-07.2 · 3 tallos: DAP equivalente = √(Σ DAP²)', () => {
    // DAP de cada tallo ≈ 10, 20 y 30 cm → √(100 + 400 + 900) ≈ 37,4
    const caps = [10, 20, 30].map((d) => d * Math.PI);
    expect(dapEquivalente(caps)).toBe(37.4);
  });

  it('CA-07.2 · exige una CAP por tallo (VAL-03)', () => {
    const r = MedicionSchema.safeParse({ altura_total_m: 10, n_tallos: 3, cap_cm: [50, 60] });
    expect(r.success).toBe(false);
  });

  it('CA-07.3 · rechaza altura de copa mayor que la altura total (VAL-02)', () => {
    const r = MedicionSchema.safeParse({ altura_total_m: 8, altura_copa_m: 9, n_tallos: 1, cap_cm: [80] });
    expect(r.success).toBe(false);
  });

  it('VAL-02 · alturas mayores de 40 m piden confirmación, más de 60 m se rechazan', () => {
    expect(requiereConfirmacionAltura(45)).toBe(true);
    expect(MedicionSchema.safeParse({ altura_total_m: 61, n_tallos: 1, cap_cm: [80] }).success).toBe(false);
  });
});
