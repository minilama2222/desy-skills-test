/**
 * El intervalo de Wilson al 95% (ADR-0024), en un módulo puro sin
 * dependencias para que lo puedan usar tanto `src/scorecard.ts` (la regla de
 * `estaRefinado`) como `src/tasa.ts` (el informe) sin un ciclo de importación.
 */

/** El z de la normal estándar para un intervalo de confianza del 95%. */
export const Z_95 = 1.96;

/** Un intervalo en proporciones 0..1 (no en porcentaje). */
export interface IntervaloDeWilson {
  inferior: number;
  superior: number;
}

/**
 * Intervalo de Wilson al 95% para `correctas` aciertos de `entregas` intentos
 * medidos (la tasa es `correctas / entregas`). Devuelve proporciones 0..1.
 *
 * Con `entregas <= 0` no hay observación: el intervalo vacío es `[0, 1]`, no
 * `NaN` ni una división por cero.
 */
export function intervaloDeWilson(
  correctas: number,
  entregas: number,
): IntervaloDeWilson {
  if (entregas <= 0) return { inferior: 0, superior: 1 };
  const z2 = Z_95 * Z_95;
  const p = Math.min(1, Math.max(0, correctas / entregas));
  const denominador = 1 + z2 / entregas;
  const centro = (p + z2 / (2 * entregas)) / denominador;
  const margen =
    (Z_95 * Math.sqrt((p * (1 - p)) / entregas + z2 / (4 * entregas * entregas))) /
    denominador;
  const inferior = Math.max(0, centro - margen);
  const superior = Math.min(1, centro + margen);
  return { inferior, superior };
}
