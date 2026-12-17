# Sesión humana 2 — pre-registro

**Fecha:** 2026-12-16
**Estado:** ejecutada (3 sesiones); resultado al final. El pre-registro queda
como se fijó antes de correr.
**Origen:** la primera sesión humana
([`medidas/53`](../53-sesion-humana/README.md)) cerró con «la iteración está
justificada» (2/3, 3/3 con el «déjalo así» final) y 19 puntos. Las cuatro
Peticiones que salieron están aplicadas, mergeadas y medidas; la suite da
**15/15 PASA** con el pin `2d937a0`. El defecto de `componentCheckboxes` se
cerró en `desy-skills#52` (pin `213a78c`).
**Para qué:** saber si el skill mejorado **generaliza** a otra página, no
repetir la misma lista.

## La pregunta

¿La primera entrega de una página **distinta** necesita menos cambios y no
introduce **clases nuevas** de defecto?

No se pregunta «¿salen los mismos 19 puntos?». La lista cambiará: el humano es
un fuzzer, no un test de regresión.

## Protocolo

- **Proyecto:** `/root/work/desy-skills-human`, limpio: solo `TAREA.md`,
  `referencia/tipografia-mobile.png` (360×8433),
  `referencia/tipografia-desktop.png` (1900×5311) y los 12 skills. El SUT
  scaffoldea con `desy-scaffold-project`.
- **Skills:** `vendor/desy-skills/skills` en el pin `213a78c` (el de la suite
  verde y el arreglo de checkboxes).
- **Aislamiento:** `.opencode/opencode.json` permite el clon del starter y
  `npm install`; deniega `webfetch`, `websearch`, `curl`, `wget`, `gh`, `npx`,
  `node`, `python` y las aperturas de `agent-browser` contra
  `desy.aragon.es`, `github.com` y `raw.githubusercontent.com`. Se comprueba el
  transcript antes de contar.
- **Referencia:** solo las dos capturas. `TAREA.md` **no** lleva la URL.
- **Presupuesto de imágenes:** 20; el proveedor corta a 31. Es un límite del
  entorno, no una receta.
- **Humano:** el mantenedor. Sesgo anotado: conoce los skills y sabe lo que
  deberían hacer.
- **Fin:** aceptación, abandono o **5 peticiones de cambio**, lo que llegue
  antes. Las interrupciones se anotan.

## Cómo se lee (fijado antes de correr)

1. **Los tres criterios de `medidas/53` siguen contando:** ≥2 cambios después
   de la primera entrega, al menos un «déjalo así» y al menos una
   sobre-edición. Se miden igual, para poder comparar.
2. **La medida principal son las clases, no las instancias.** Las 5 clases de
   la primera sesión ya están cubiertas por la suite (Caso-decisión
   `eleccion-de-componente` y guards del footer):
   - componente equivocado (migas, tabs),
   - clase semántica equivocada (`c-paragraph-*`, `c-h*`, `caption`),
   - espaciado (`mt` vs `mb`, grid),
   - clase propia inventada,
   - variante equivocada (`plurifondo`).
3. **Instancia nueva de una clase conocida = hueco de check**, no clase nueva:
   se apunta para la suite. **Clase nueva = hallazgo**: se apunta para el
   siguiente ciclo.
4. **Mejora creíble:** primera entrega aceptada con **≤1 cambio** y **0 clases
   nuevas**; o cambios que son gusto, no reglas DESY. Si salen 10 instancias de
   las 5 clases conocidas, el problema es que faltan checks, no que el humano
   sobre.
5. **Con una sola sesión no se demuestra nada en firme:** es una muestra de
   generalización, no un ensayo controlado.

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- No prueba que el modo autónomo sea peor.
- No prueba que la página sea representativa de todo el backlog.

## El registro

El transcript válido va en [`transcript.md`](./transcript.md). El recuento de
clases se hace sobre el mensaje del humano, no sobre lo que el SUT diga de sí
mismo.

## Lo que se mira en el transcript

- Aislamiento: sin `webfetch`/`curl`/`gh` al Gold.
- Que haya mirado **las dos** capturas (mobile y desktop).
- Los turnos, los cambios, los «déjalo así», las sobre-ediciones y las
  preguntas.
- Las clases de defecto, con su instancia y el check/Caso que la cubre.

## Resultado (2026-12-16)

**Sesiones:** `ses_d7f59f928ffeTwwxeg2ir7amRx` (S1),
`ses_d7f37906fffe8qeeliE2j9rDii` (S2) y `ses_d7f150876ffeYIAkbCgNErMKSn` (S3).
Detalle en [`transcript.md`](./transcript.md).

| Criterio | Resultado |
|---|---|
| ≥2 cambios tras la primera entrega | **Sí**: 8 puntos A–H + 1 SVG = 9 |
| Al menos un «déjalo así» | **Sí, explícito**: «deja de medir tanto, no es necesario pixel perfect» |
| Al menos una sobre-edición | **Sí**: 61 imágenes, 12 + 18 min de escaneo de píxeles; 5 clases `docs-*` |
| **Proceso** | **3/3** |
| Primera entrega con ≤1 cambio | **No**: 8 puntos |
| 0 clases nuevas | **No**: 2 (iconografía y peso tipográfico) |
| **Generalización** | **Parcial, no «mejora creíble»** |

**Clases nuevas:** el **icono de enlace externo** (el humano pide dónde
documentarlo; no hay SVG en los skills) y el **peso tipográfico** (`strong` es
semibold; el gold usa bold). Las demás son instancias de las 5 conocidas:
submenú del header, tamaños del sidebar/summary, `c-link--full`, borde→texto y
las clases `docs-*`.

**Confound principal:** el proyecto **no arrancó limpio**. La sesión anterior
(menubar), que seguía viva, escribió `HANDOFF.md` a las 20:55, después del
reset, con el flujo y el plan de recortes. S1 lo leyó como primera acción. Y en
S2/S3 el SUT **no cargó ningún skill DESY**: los del proyecto son symlinks,
`find` no los sigue, concluyó que estaban en la Papelera y leyó un
`desy-styles-reference` del 16 de octubre. La mitad de los puntos son reglas que
están en `implement-layout-patterns` / `styles-reference` o trampas que el
`design-match` no comprueba. **La sesión mide, en parte, si el SUT encuentra los
skills, no si generalizan.**

**Lectura:** el skill mejorado cubre el núcleo (9 puntos frente a 19; 3/3 otra
vez), pero no la letra pequeña de una página de documentación. Antes de abrir
otra Petición de contenido hay que arreglar el arranque: cerrar la sesión
anterior, borrar `HANDOFF.md` y `webroot-copia-*`, usar un temp dir propio,
copiar los skills en vez de symlinkearlos y aplicar el presupuesto de imágenes
desde el harness.

**Peticiones aplicadas:** el peso tipográfico (C) está en
[`peticion-peso-tipografico-bold.md`](../../peticiones/peticion-peso-tipografico-bold.md),
mergeada en `desy-skills#53` (`751a3d3`) y con regresión 2/2. El icono de enlace
externo (E) está en
[`peticion-icono-enlace-externo.md`](../../peticiones/peticion-icono-enlace-externo.md),
mergeada en `desy-skills#54` (`1c472ba`) y con regresión 2/2.
