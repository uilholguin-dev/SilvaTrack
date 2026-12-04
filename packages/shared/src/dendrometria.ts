import { z } from 'zod';

/** HU-07 · DAP de un tallo a partir de su CAP (cm): DAP = CAP / π. */
export const dapDesdeCap = (capCm: number): number => capCm / Math.PI;

/**
 * HU-07 · DAP equivalente para uno o varios tallos: √(Σ DAP²), redondeado a 1 decimal.
 * Misma fórmula que silvatrack.dap_equivalente() en specs/datos/schema.sql.
 */
export function dapEquivalente(capsCm: readonly number[]): number | null {
  if (capsCm.length === 0) return null;
  const suma = capsCm.reduce((acc, cap) => acc + dapDesdeCap(cap) ** 2, 0);
  return Math.round(Math.sqrt(suma) * 10) / 10;
}

/** Esquema de medición con las reglas VAL-02 y VAL-03 del contrato. */
export const MedicionSchema = z
  .object({
    altura_total_m: z.number().positive().max(60, 'VAL-02: la altura total no puede superar 60 m'),
    altura_copa_m: z.number().positive().optional(),
    diametro_copa_m: z.number().positive().optional(),
    n_tallos: z.number().int().min(1).max(50),
    cap_cm: z.array(z.number().min(1, 'VAL-03').max(1500, 'VAL-03')),
  })
  .superRefine((m, ctx) => {
    if (m.altura_copa_m !== undefined && m.altura_copa_m > m.altura_total_m) {
      ctx.addIssue({ code: 'custom', path: ['altura_copa_m'], message: 'VAL-02: la altura de copa no puede superar la altura total' });
    }
    if (m.cap_cm.length !== m.n_tallos) {
      ctx.addIssue({ code: 'custom', path: ['cap_cm'], message: 'VAL-03: debe haber una CAP por cada tallo' });
    }
  });

export type Medicion = z.infer<typeof MedicionSchema>;

/** VAL-02 · alturas mayores de 40 m piden confirmación (no son error). */
export const requiereConfirmacionAltura = (alturaM: number): boolean => alturaM > 40;
