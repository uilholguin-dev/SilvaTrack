/** Catálogo `estado_flujo` · copia de specs/catalogos/estado_flujo.csv (una prueba verifica que coincidan). */
export const ESTADOS_FLUJO = [
  { codigo: 'borrador', etiqueta: 'Borrador', fase: 'v1' },
  { codigo: 'revisado', etiqueta: 'Revisado', fase: 'v1' },
  { codigo: 'exportado', etiqueta: 'Exportado al SAU', fase: 'v1' },
  { codigo: 'ingreso', etiqueta: 'Ingreso', fase: '2' },
  { codigo: 'vb_interventor', etiqueta: 'VB Interventor', fase: '2' },
  { codigo: 'aprobado', etiqueta: 'Aprobado', fase: '2' },
  { codigo: 'no_aprobado_interventor', etiqueta: 'NO aprobado por el interventor', fase: '2' },
  { codigo: 'no_aprobado_funcionario', etiqueta: 'NO aprobado por el funcionario', fase: '2' },
  { codigo: 'eliminado', etiqueta: 'Eliminado', fase: 'v1' },
] as const;

export type EstadoFlujo = (typeof ESTADOS_FLUJO)[number]['codigo'];
