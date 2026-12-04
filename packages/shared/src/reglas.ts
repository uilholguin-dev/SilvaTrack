import obligatorios from '../../../specs/rules/obligatorios.json';

export type Grupo = keyof typeof obligatorios.grupos;

/** VAL-01 · grupo de reglas al que pertenece un tipo de intervención del catálogo SAU. */
export function grupoDeTipo(tipoIntervencion: string): Grupo {
  const g = (obligatorios.tipo_a_grupo as Record<string, string>)[tipoIntervencion];
  if (!g) throw new Error(`Tipo de intervención desconocido: ${tipoIntervencion}`);
  return g as Grupo;
}

/** Sección 5 · campos obligatorios para un tipo de intervención. */
export function camposObligatorios(tipoIntervencion: string): readonly string[] {
  return obligatorios.grupos[grupoDeTipo(tipoIntervencion)];
}

/** HU-11 · devuelve los campos obligatorios vacíos de un registro. */
export function camposFaltantes(tipoIntervencion: string, registro: Record<string, unknown>): string[] {
  return camposObligatorios(tipoIntervencion).filter((campo) => {
    const v = registro[campo];
    return v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
  });
}
