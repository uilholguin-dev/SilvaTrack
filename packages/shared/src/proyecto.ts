import { z } from 'zod';
import { MUNICIPIOS, type CodigoMunicipio } from './catalogos/municipio';

export { MUNICIPIOS, type CodigoMunicipio };

const codigosMunicipio = MUNICIPIOS.map((m) => m.codigo) as [CodigoMunicipio, ...CodigoMunicipio[]];

/** Contrato de datos `proyecto` (CONTRATO §11) y `ProyectoNuevo` (specs/api/openapi.yaml). */
export const proyectoNuevoSchema = z.object({
  id: z.string().uuid(),
  nombre: z.string().trim().min(1, 'Escribe el nombre del proyecto'),
  contrato: z.string().trim().min(1, 'Escribe el número de contrato'),
  municipio: z.enum(codigosMunicipio, { errorMap: () => ({ message: 'Elige un municipio del catálogo' }) }),
  comuna: z.string().trim().min(1).nullable().default(null),
  plantilla: z.string().trim().min(1).default('estandar'),
  fecha_inicio_contrato: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Escribe la fecha de inicio como AAAA-MM-DD')
    .refine((f) => !Number.isNaN(Date.parse(f)), 'La fecha de inicio no es válida'),
});

export type ProyectoNuevo = z.output<typeof proyectoNuevoSchema>;
export type EstadoProyecto = 'activo' | 'cerrado';

export type ResultadoValidacion =
  | { ok: true; datos: ProyectoNuevo }
  | { ok: false; errores: Partial<Record<keyof ProyectoNuevo, string>> };

/** HU-01 · valida un proyecto nuevo y devuelve un mensaje por campo (CA-01.1). */
export function validarProyectoNuevo(entrada: unknown): ResultadoValidacion {
  const r = proyectoNuevoSchema.safeParse(entrada);
  if (r.success) return { ok: true, datos: r.data };
  const errores: Partial<Record<keyof ProyectoNuevo, string>> = {};
  for (const issue of r.error.issues) {
    const campo = issue.path[0] as keyof ProyectoNuevo;
    errores[campo] ??= issue.message;
  }
  return { ok: false, errores };
}

const normalizar = (contrato: string) => contrato.trim().toLowerCase();

/** HU-01 · CA-01.2 · proyectos activos que ya usan el mismo contrato. */
export function proyectosConMismoContrato<T extends { contrato: string; estado: EstadoProyecto }>(
  contrato: string,
  proyectos: readonly T[],
): T[] {
  const buscado = normalizar(contrato);
  return proyectos.filter((p) => p.estado === 'activo' && normalizar(p.contrato) === buscado);
}

const normalizarNombre = (nombre: string) => nombre.trim().replace(/\s+/g, ' ').toLowerCase();

/** HU-01 · CA-01.4 · el nombre ya lo usa otro proyecto (sin importar mayúsculas ni espacios). */
export function nombreRepetido(nombre: string, proyectos: readonly { nombre: string }[]): boolean {
  const buscado = normalizarNombre(nombre);
  return proyectos.some((p) => normalizarNombre(p.nombre) === buscado);
}
