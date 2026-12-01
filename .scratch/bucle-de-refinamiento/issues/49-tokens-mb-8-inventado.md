# 49: `tokens-del-sistema` suspende por un `mb-8` inventado

**What to build:** que la página no invente escala numérica de Tailwind —
`mb-8`— y que el cierre de `desy-design-match` haga el barrido de tokens antes
de dar la página por terminada.

**Blocked by:** —

**Status:** needs-triage

- [ ] Diagnosticar la clase ofensora y la sección que la permite
- [ ] Decidir si el arreglo va en `desy-design-match` (barrido de tokens al
      cerrar), en `desy-styles-reference` (ejemplo explícito) o en
      `desy-validate-accessibility` (gate)
- [ ] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [ ] Cerrar con 0 fallos de `tokens-del-sistema` en 3 entregas y 3 intentos

## La evidencia

Corrida 1 sobre el pin `ac957c6`, Ejecución 2
(`reports/pin-ac957c6-1/ejecuciones/implement-pattern/patron-pagina-paso-1-nombre-nif/2.json`):

- Artefacto: `dist/formulario-identidad.html`.
- Clase ofensora: `<fieldset class="mb-8">`.
- `mb-8` no aparece en el Gold; `utilidadesDelGold` no la exime y
  `esUtilityTailwindPorDefecto` la marca como escala numérica.
- El resto de la página pasó; el fallo es solo esa clase.

## Diagnóstico

- `desy-styles-reference` ya prohíbe la escala numérica (`p-4`, `gap-3`,
  `mb-3!`) y da la escala de tokens (1rem, 1.75rem…).
- `desy-design-match` ya dice «redondea al token, nunca al píxel» y prohíbe
  `pt-4`, `gap-1.5`, `mb-3!`, pero no ejecuta el grep de tokens al cerrar.
- `desy-preflight-check` tiene el grep en el checklist de salida, pero el flujo
  lo leyó al principio, no al final.
- El `mb-8` es un valor de 2rem que no existe en la escala; el token más cercano
  es `mb-lg` (1.75rem) o `mb-xl` (2.5rem).

Decisión pendiente. Recomendación: que `desy-design-match` cierre con el mismo
grep de `desy-styles-reference` sobre el HTML final y no permita cerrar con
coincidencias; el `mb-8` es el caso que lo dispara.

## Lo que no debe hacer

- No tocar el check `tokens-del-sistema`.
- No cambiar el prompt del Caso.
- No tocar el pin ni `vendor/`.
