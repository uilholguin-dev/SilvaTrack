/** HU-04 · CA-04.1/CA-04.2 · precisión máxima aceptada sin confirmar, en metros. */
export const PRECISION_MAXIMA_M = 10;

/** HU-04 · CA-04.3 · distancia a la que se avisa de un posible duplicado, en metros. */
export const DISTANCIA_DUPLICADO_M = 1;

export type Punto = { lat: number; lng: number };

export function precisionAceptable(precisionM: number | null | undefined): boolean {
  return precisionM !== null && precisionM !== undefined && precisionM <= PRECISION_MAXIMA_M;
}

/** Distancia entre dos puntos en metros (fórmula del haversine). */
export function distanciaMetros(a: Punto, b: Punto): number {
  const R = 6_371_008.8;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** CA-04.3 · individuos a menos de 1 m del punto. */
export function vecinosCercanos<T extends Punto>(punto: Punto, existentes: readonly T[]): T[] {
  return existentes.filter((e) => distanciaMetros(punto, e) < DISTANCIA_DUPLICADO_M);
}
