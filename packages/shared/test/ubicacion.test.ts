import { describe, expect, it } from 'vitest';
import { distanciaMetros, PRECISION_MAXIMA_M, precisionAceptable, vecinosCercanos } from '../src/ubicacion';

describe('HU-04 · Reglas de ubicación', () => {
  it('CA-04.1 y CA-04.2 · 10 m o menos es aceptable; peor que 10 m pide confirmar', () => {
    expect(PRECISION_MAXIMA_M).toBe(10);
    expect(precisionAceptable(4.5)).toBe(true);
    expect(precisionAceptable(10)).toBe(true);
    expect(precisionAceptable(10.1)).toBe(false);
    expect(precisionAceptable(null)).toBe(false);
  });

  it('mide la distancia entre dos puntos en metros', () => {
    // 1 segundo de arco de latitud ≈ 30,7 m
    expect(distanciaMetros({ lat: 6.2442, lng: -75.5812 }, { lat: 6.2442 + 1 / 3600, lng: -75.5812 })).toBeCloseTo(30.7, 0);
    expect(distanciaMetros({ lat: 6.2442, lng: -75.5812 }, { lat: 6.2442, lng: -75.5812 })).toBe(0);
  });

  it('CA-04.3 · avisa de los individuos a menos de 1 m', () => {
    const p = { lat: 6.2442, lng: -75.5812 };
    const cerca = { codigo: 'ARB-001', lat: 6.2442 + 0.000005, lng: -75.5812 }; // ≈ 0,55 m
    const lejos = { codigo: 'ARB-002', lat: 6.2442 + 0.00002, lng: -75.5812 }; // ≈ 2,2 m
    expect(vecinosCercanos(p, [cerca, lejos]).map((v) => v.codigo)).toEqual(['ARB-001']);
  });
});
