# Macros con `caller` en `desy-html`: envolverlos, no copiar su HTML

**Ficheros destino:** `skills/desy-implement-component/SKILL.md` (sección nueva
«Macros con `caller`», antes de «Macros atómicos») y
`skills/desy-implement-layout-patterns/SKILL.md` («Cards grid (misma altura)»).
Opcional: una línea en `desy-component-recognizer` junto al catálogo.

**Origen:** la suite de 19 Casos con el pin `48e7a69`
([`medidas/61`](../medidas/61-suite-19/README.md)). `card-icono` suspende, entre
otras cosas, por `usa-macro-card`: la Ejecución 7 copia el `<article>` crudo de
«Cards grid» de `desy-implement-layout-patterns` en vez de llamar a
`componentCard`. La Ejecución 1 de la suite anterior y la 7 de esta hacen lo
mismo; `card-con-boton` también tiene una entrega con macro propio. El patrón se
repite en **todos los macros que usan `caller`** (card, modal, dialog, dropdown,
details, alert, item, media-object, fieldset, tooltip, header…).

**Estado:** aplicada — PR #63 mergeado en `638f61a`; pin `638f61a`.

---

## 1. El cambio, en una frase

Que las skills digan, con un ejemplo copiable, que un macro con `caller` se usa
con `{% call macro({...}) %}…{% endcall %}` (o se envuelve en otro macro que
haga ese `call`), y que **no se copia el HTML que el macro genera**; y que el
ejemplo de «Cards grid» deje de ser una plantilla de `<article>` crudo.

`caller` es el **slot** del macro: el macro decide dónde va el contenido y tú
pasas el bloque, que puede ser HTML y otras llamadas a macros. No es un
parámetro de datos ni un texto plano. Algunos `_examples` de la librería pasan
`caller` como **string pre-renderizado** (`{% set contenido %}…{% endset %}` +
`caller: contenido`); eso vale para contenido ya montado, pero para anidar
componentes o HTML complejo se usa el bloque `{% call %}`.

**Esto es de `desy-html` (Nunjucks).** En `desy-angular` no existe `caller`: el
contenido se pasa con proyección (`<ng-content>`) o con inputs/`ng-template`
según el componente. No traduzcas `{% call %}` a Angular; para Ionic, la API de
la librería.

## 2. Por qué (evidencia)

La Ejecución 7 de `card-icono` escribió:

```html
<article class="h-full p-base border border-neutral-base rounded-sm relative hover:bg-neutral-light">
  <h3 id="acceso-notificaciones" class="c-h3 mb-sm">
    <a href="#" class="c-link c-link--full">Mis notificaciones y comunicaciones</a>
  </h3>
  ...
</article>
```

Ese `<article>` es **literalmente** el ejemplo de
`desy-implement-layout-patterns` → «Cards grid (misma altura)». El SUT siguió el
ejemplo estructural y no el macro; `usa-macro-card` lo cazó. No es que no sepa
que existe `componentCard`: en la misma sesión, otras ejecuciones lo usan. Es que
el ejemplo de layout le da una plantilla completa que puede copiar.

El skill de componente solo dice «usa el macro con `caller`», sin mostrar el
`{% call %}` ni cómo se envuelve. El catálogo describe `caller` con una cita
larga en inglés; no es un ejemplo.

## 3. El texto propuesto

### En `desy-implement-component`, sección nueva «Macros con `caller` (solo `desy-html`)»

> ### Macros con `caller` (solo `desy-html`)
>
> `componentCard`, `componentModal`, `componentDialog`, `componentDropdown`,
> `componentDetails`, `componentAlert`, `componentItem`, `componentMediaObject`,
> `componentFieldset` y `componentTooltip` reciben el contenido como **bloque
> Nunjucks** (`caller`), no como un parámetro de texto. Se usan con `call`:
>
> `caller` es el **slot** del macro: el macro decide dónde va el contenido; tú
> pasas un bloque que puede contener HTML y otras llamadas a macros. No es un
> dato: no lo pases como `title` o `text`. Algunos `_examples` lo pasan como
> string pre-renderizado (`{% set contenido %}…{% endset %}` + `caller:
> contenido`); eso vale si el contenido ya está montado, pero para anidar usa
> el bloque.
>
> **Esto es de `desy-html` (Nunjucks).** En `desy-angular` no hay `caller`: el
> contenido se pasa con proyección (`<ng-content>`) o con inputs/`ng-template`
> según el componente. No traduzcas `{% call %}` a Angular; para Ionic, la API
> de la librería.
>
> ```njk
> {% call componentCard({
>   "classes": "h-full",
>   "containerClasses": "p-base border border-neutral-base rounded-sm"
> }) %}
>   <h3 class="c-h3"><a href="#" class="c-link">Título</a></h3>
>   <div class="prose max-w-none"><p>Texto.</p></div>
> {% endcall %}
> ```
>
> Si necesitas una variante con nombre, **envuelve** el macro y pasa el bloque:
>
> ```njk
> {% macro componentCardTramite(params) %}
>   {% call componentCard({
>     "classes": "h-full",
>     "containerClasses": "flex flex-col p-base bg-neutral-light"
>   }) %}
>     <h3 class="c-h3"><a href="{{ params.href }}" class="c-link">{{ params.title }}</a></h3>
>     <div class="prose max-w-none"><p>{{ params.text }}</p></div>
>   {% endcall %}
> {% endmacro %}
> ```
>
> **No copies el HTML del macro.** Si escribes el `<article>`, el `<section>` o
> el `<div class="c-…">` que el macro ya genera, estás reescribiendo el
> componente: pierdes sus parámetros, sus clases y sus actualizaciones. El
> wrapper solo aporta datos y contenido; el macro aporta la estructura.
>
> Para el resto de macros con `caller` en `desy-html`, el patrón es el mismo:
> mira el `_examples.<componente>.njk` de la librería y envuelve, no copies.

### En `desy-implement-layout-patterns`, «Cards grid (misma altura)»

Sustituir el `<article>` crudo del ejemplo por la llamada al macro (mismas
clases, misma estructura):

```njk
{% from "components/card/_macro.card.njk" import componentCard %}

<ul class="grid grid-cols-2 lg:grid-cols-4 content-stretch gap-base">
  <li>
    {% call componentCard({
      "classes": "h-full",
      "containerClasses": "p-base border border-neutral-base rounded-sm relative hover:bg-neutral-light"
    }) %}
      <h3 id="titulo-card-1" class="c-h3">
        <a href="#" class="c-link c-link--full">Servicios sociales</a>
      </h3>
      <div class="prose max-w-none mb-base">
        <p>Información de discapacidad, dependencia y hogares.</p>
      </div>
    {% endcall %}
  </li>
  <!-- ... más cards ... -->
</ul>
```

Y una nota antes del bloque:

> **No copies el `<article>` a mano.** Es el HTML que genera `componentCard`;
> usa el macro con `{% call %}` (ver `desy-implement-component` → «Macros con
> `caller`»). El ejemplo queda para leer la estructura y las clases.

### Opcional en `desy-component-recognizer`

Una línea junto al catálogo: «En `desy-html`, si el componente declara `caller`,
el contenido va en un bloque `{% call %}`; no es un parámetro `html`». El detalle
vive en `desy-implement-component`.

## 4. Restricciones

- **No cambiar la librería ni añadir un macro nuevo.** El arreglo es de prosa y
  de ejemplo.
- No perder las clases del ejemplo de layout (`h-full`, `p-base`, borde,
  `c-link--full` solo con un enlace, etc.); el ejemplo macro debe conservarlas.
- No convertir `caller` en un parámetro `html` en `desy-html`: el bloque es lo
  que permite anidar componentes y mantener el contexto.
- No llevar `{% call %}`/`caller` a `desy-angular` o Ionic: allí el contenido se
  pasa con la API de la librería (`<ng-content>`, inputs, `ng-template`).
- No tocar los Casos ni los prompts: el guard `usa-macro-card` es correcto; el
  cambio es que el SUT tenga un ejemplo que no le invite a copiar el HTML.
- No duplicar el ejemplo en tres skills: el detalle en
  `desy-implement-component`; en layout-patterns, el ejemplo de cards; en el
  recognizer, una línea.

## 5. Cómo se valida

- [ ] **Desk check:** la sección «Macros con `caller`» existe con los dos
      ejemplos; «Cards grid» usa `{% call componentCard(...) %}` y conserva las
      clases; la nota «no copies el `<article>`» está.
- [ ] **Medida:** `card-icono --n 3` con el pin nuevo. La Ejecución 7 (la que
      copiaba el `<article>`) debe usar `componentCard`; `card-icono` debería
      pasar de 1/3 a 2/3 o 3/3. `card-con-boton` (2/3) también puede mejorar.
- [ ] **No romper:** `card-icono` sigue midiendo `c-link--full`, `h3.c-h3`,
      `<strong>` e icono 24/36; `card-con-boton` sigue midiendo la condición
      contraria.
- [ ] **Replay:** las Ejecuciones guardadas no cambian de Grade (el cambio es de
      prosa; el grader no se toca).

## 6. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-implement-layout-patterns`
- `desy-component-recognizer` (opcional)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No relajar `usa-macro-card`.
- No convertir el ejemplo de layout en un macro distinto de `componentCard`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada y mergeada: PR #63 (`638f61a`); pin `638f61a`.

- **Worktree:** `card-icono --n 3 --skills-local` → **3/3 EXCELENTE**. La
  ejecución que copiaba el `<article>` del ejemplo de «Cards grid» ahora usa
  `componentCard`; también desaparece el `titulo-c-h3`.
- **Suite completa con el pin:** **19/19 PASA** (57/57 entregas).
  `card-con-boton` queda 2/3 (una entrega vuelve al macro propio y a un botón
  no transparente), pero el Caso PASA; no es el objetivo de esta Petición.
- No se toca `usa-macro-card`.
