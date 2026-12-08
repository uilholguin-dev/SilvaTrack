/** D-06 · formato del código consecutivo: ARB- seguido de 3 o más dígitos. */
const FORMATO = /^ARB-(\d{3,})$/;

/** D-06 · forma de comparar códigos: sin espacios y en mayúsculas. */
export function normalizarCodigo(codigo: string): string {
  return codigo.replace(/\s+/g, '').toUpperCase();
}

/** HU-05 · el siguiente código del proyecto: el número más alto que siga el formato, más 1. */
export function siguienteCodigo(codigosDelProyecto: readonly string[]): string {
  let mayor = 0;
  for (const codigo of codigosDelProyecto) {
    const m = FORMATO.exec(codigo.trim());
    if (m) mayor = Math.max(mayor, Number(m[1]));
  }
  return `ARB-${String(mayor + 1).padStart(3, '0')}`;
}

/**
 * HU-05 · CA-05.2 y CA-05.6 · el código ya existe en el proyecto.
 * `codigosDelProyecto` debe incluir los de individuos eliminados.
 */
export function codigoRepetido(codigo: string, codigosDelProyecto: readonly string[]): boolean {
  const buscado = normalizarCodigo(codigo);
  return codigosDelProyecto.some((c) => normalizarCodigo(c) === buscado);
}
