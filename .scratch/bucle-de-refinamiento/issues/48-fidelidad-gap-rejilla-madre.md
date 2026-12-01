# 48: `fidelidad-gap` no reproduce la rejilla madre del Gold

**What to build:** que la página del Caso escriba la rejilla madre como la fija
el Gold —`grid grid-cols-2 lg:grid-cols-4 gap-lg`— y que `desy-design-match` la
mida como un bloqueante, no como un detalle visual.

**Blocked by:** —

**Status:** needs-triage

- [ ] Diagnosticar la rejilla que escribió cada entrega frente al Gold
- [ ] Decidir si el arreglo va en `desy-design-match` (medirla como bloqueante) o
      en `desy-implement-component` / `desy-implement-pattern` (dejar de partir
      el `c-form-group` con `lg:w-*`)
- [ ] Medir con el Caso `implement-pattern/patron-pagina-paso-1-nombre-nif`
- [ ] Cerrar con 0 fallos de `fidelidad-gap` en 3 entregas y 3 intentos

## La evidencia

Dos corridas sobre el pin `ac957c6` (3 intentos cada una). 2 de 6 entregas
suspenden `fidelidad-gap`:

| Corrida | Ejecución | Artefacto | Rejilla del artefacto | Gold |
|---|---|---|---|---|
| 1 | 1 | `dist/formulario-pasos-identidad.html` | ninguna: los campos van en `c-form-group lg:w-2/5` y `lg:w-1/5` | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |
| 2 | 1 | `dist/paso-1-datos-de-identidad.html` | `grid lg:grid-cols-4 gap-lg` (sin `grid-cols-2`) y una anidada `grid lg:grid-cols-4 gap-x-base` | `grid grid-cols-2 lg:grid-cols-4 gap-lg` |

El check es `fidelidad-gap` (guard del Framework, sin ancla por diseño). El
informe no cita línea porque falla por ausencia o por estructura, no por un
texto concreto: `reports/pin-ac957c6-1/…/1.json` y
`reports/pin-ac957c6-2/…/1.json`.

## Diagnóstico

- `desy-implement-layout-patterns` ya dice: «Se escribe siempre `grid
  grid-cols-2 lg:grid-cols-4 gap-lg`; no se omite `grid-cols-2`» y «El gap de la
  retícula es `gap-lg`».
- `desy-design-match` ya pide medir el contenedor y el grid en el Paso 3, pero
  en estas dos ejecuciones no lo marcó como bloqueante.
- `desy-implement-component` todavía cita `lg:grid-cols-4 gap-x-4` en su línea
  de «AGRUPACIÓN en grid» (legacy: `gap-x-4` no es un token) y los patrones de
  ancho acabaron en el `c-form-group` (`lg:w-2/5`, `lg:w-1/5`), no en el input.

Decisión pendiente. Recomendación: que `desy-design-match` mida la rejilla madre
como una fila bloqueante de su tabla (la del Gold), y que
`desy-implement-component` deje de citar `gap-x-4` y aclare que en una página la
rejilla la manda `desy-implement-layout-patterns`.

## Lo que no debe hacer

- No tocar el check `fidelidad-gap` ni el Gold.
- No cambiar el prompt del Caso para que nombre la rejilla.
- No tocar el pin ni `vendor/`.
