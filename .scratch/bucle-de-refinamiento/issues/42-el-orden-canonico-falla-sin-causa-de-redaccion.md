# 42: El orden canónico falla 5 de 9 sin causa de redacción

**What to build:** decidir qué hacer con `encadenado-canonico`. No es una
petición de prosa: el orden está escrito en **nueve sitios** (tabla y checklist
de `desy-preflight-check`, «Cargar»/«Posición»/«Siguiente skill típica» de
`desy-design-match`, y «Cargar»/«Posición»/«Related» de
`desy-validate-accessibility`), sin una sola contradicción. Aun así falla.

**Blocked by:** —

**Status:** done — la vía 1 está implementada (ADR-0022, `047502a`) y la vía 2
(11/12) se mergea como mejora medida. Queda el issue 45 si se quiere atacar la
causa.

**Status depende de:** una decisión de diseño del harness o del Caso, en tres
direcciones (la tercera apareció al leer `desy-design-match`):

1. **El guard es más estricto que la conducta que un SUT puede dar.** Seis
   guards independientes y un modelo estocástico: la secuencia se cumple «casi
   siempre», y el guard exige «siempre». Entonces el guard mide una perfección
   que no es del skill, y hay que decidir si eso es lo que se quiere medir.
2. **El flujo puede hacerse ineludible.** Hoy el orden se aprende al principio
   (preflight) y no se vuelve a leer en la transición. Si hay una forma de que
   cada skill compruebe el paso anterior antes de arrancar, eso sí es una
   petición con hipótesis.
3. **El conocimiento vive en el skill equivocado.** El modo dominante de fallo (4
   de 8: Ejecuciones 3, 15, 19 y la 8 del árbol anterior) es invocar
   `design-match` **antes** de elegir plantilla: el agente necesita *leer* el
   mockup y el único skill que enseña a hacerlo es `design-match`, que solo se
   anuncia como verificación posterior. **Es una petición con hipótesis**:
   [peticion-design-match-en-bucle](../peticiones/peticion-design-match-en-bucle.md).

- [x] Elegir 1, 2 o 3 (se probó la 3 y la 2; se cierra con la 1)
- [x] La 3 está escrita, medida y mergeada: `design-match` como bucle (PR #42,
      `cbfb630`) sube el encadenado de 1/4 a 4/6, pero no lo cierra.
- [x] Decidido: vía 2. Petición
      [peticion-testigo-obligatorio](../peticiones/peticion-testigo-obligatorio.md),
      rama `skill/testigo-obligatorio`.
- [x] Vía 2 medida: **11/12** en dos corridas (regresiones limpias). No llega al
      «verde en todas».
- [x] Probada la marca de medición: se leyó y **no se emitió** ni una vez.
- [x] Vía 1 implementada: el Grade mide la página y el encadenado es un eje
      propio (ADR-0022). Medido: 16 Ejecuciones guardadas cambian de Grade y se
      re-graduán; `replay-grader` lo declara.
- [x] Vía 2 mergeada como mejora medida (PR #43, `77a8c7d`): 4/6 → 11/12. El pin se bumpeó a ese commit.
- [x] Skill de cierre medido y **descartado**
      ([peticion-skill-de-cierre](../peticiones/peticion-skill-de-cierre.md)):
      5/7, invocado 4/7; pide shell/captura que el SUT no tiene y, cuando se
      invocó, no devolvió al paso que tocaba.
- [x] **Vía 1 decidida y escrita:** `encadenado-canonico` mide el proceso, no la
      página; se reporta como eje `encadenado: ok/total`.
- Si se quiere seguir: [issue 45](45-el-estado-fuera-del-modelo.md) — el estado
  fuera del modelo (plan de página graduable). Es la única vía que ataca la
  causa, y no es prosa. No es parte de este issue.

## Las cuatro palancas medidas (2026-11-29)

| Palanca | enc |
|---|---|
| prosa genérica del grid | 4/6 |
| `design-match` en bucle (PR #42) | 4/6 |
| testigo obligatorio (vía 2) | **11/12** |
| skill de cierre (paso 6) | 5/7 |
- [x] Si es 1, dejar escrito qué mide entonces el `encadenado-canonico` (ADR-0022)

## La evidencia

Árbol publicado `a0b29172`, nueve Ejecuciones (5, 6, 7, 12–17): **5 fallan**.

- **Inversión de los dos últimos pasos** (`validate-accessibility` antes de
  `design-match`): 5 y 7.
- **`design-match` adelantado al principio**, antes de `choose-page-template`:
  13, 14 y 15 (y la 8 del árbol anterior).

En las dos suites del 26/11: **3 de 9 intentos** del Caso fallan por orden (suite
1: el 3.º; suite 2: el 1.º y el 4.º).

Una petición ya intentó la mitad «valida la versión final» y **no funcionó**: 1
EXCELENTE de 4 y la inversión reapareció con la frase leída. Está en
[`peticion-validar-la-version-final.md`](../peticiones/peticion-validar-la-version-final.md),
descartada con medida.
