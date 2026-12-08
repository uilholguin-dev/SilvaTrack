/** Catálogo `municipio` · copia de specs/catalogos/municipio.csv (una prueba verifica que coincidan). */
export const MUNICIPIOS = [
  { codigo: 'barbosa', etiqueta: 'Barbosa' },
  { codigo: 'bello', etiqueta: 'Bello' },
  { codigo: 'caldas', etiqueta: 'Caldas' },
  { codigo: 'copacabana', etiqueta: 'Copacabana' },
  { codigo: 'envigado', etiqueta: 'Envigado' },
  { codigo: 'girardota', etiqueta: 'Girardota' },
  { codigo: 'itagui', etiqueta: 'Itagüí' },
  { codigo: 'la_estrella', etiqueta: 'La Estrella' },
  { codigo: 'medellin', etiqueta: 'Medellín' },
  { codigo: 'sabaneta', etiqueta: 'Sabaneta' },
] as const;

export type CodigoMunicipio = (typeof MUNICIPIOS)[number]['codigo'];
