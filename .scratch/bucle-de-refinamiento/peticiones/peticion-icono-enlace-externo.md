# Documentar el SVG del enlace externo (flecha diagonal) en `desy-implement-component`

**Fichero destino:** `skills/desy-implement-component/SKILL.md` (ruta dentro de
`desy-skills`).

**Origen:** sesión humana 2
([`medidas/55`](../medidas/55-sesion-humana-2/transcript.md)), punto E: «Los
iconos svg de “Enlace en una ventana nueva” y otros enlaces con flecha, tienen un
icono diferente que el gold. Ese tipo de enlaces que son externos tienen un svg
determinado en la documentación de DESY y que no sé si está en algún skill o cómo
documentarlo en alguna skill». Artefacto: `src/pagina-tipografia.html`,
`externalIcon()`.

**Estado:** aplicada — PR #54 mergeado en `1c472ba`; medida 2/2 y regresión 2/2; `bump-pin` hecho.

**PR:** https://github.com/minilama2222/desy-skills/pull/54 (mergeado en `1c472ba`)

---

## 1. El cambio, en una frase

Que `desy-implement-component` documente el SVG exacto del enlace externo (flecha
diagonal `↗`, `viewBox="0 0 16 16"`) y la regla de cuándo va dentro del `<a>`,
para que el agente no lo invente ni use el icono de caja.

## 2. Por qué (evidencia)

`desy-html` **no trae** un icono de enlace externo. El catálogo del recognizer
solo lo describe («icono de enlace externo»), sin SVG. El SUT lo intentó tres
veces:

1. Un icono de caja con flecha (`viewBox="0 0 24 24"`, dos `path`, `role="img"`),
   que no era el del gold.
2. Una flecha dibujada a mano (`viewBox="0 0 14 14"`, `stroke`), más pequeña que
   la del gold.
3. El SVG exacto, solo cuando el humano lo pegó en el chat.

El humano tuvo que darlo porque el skill no lo tiene:

```
check:      (no hay check de suite; es una sesión humana)
evidencia:  «desy-html no trae icono de enlace externo; la documentación usa la
             flecha diagonal, no la caja»
esperado:   el SVG exacto y la regla, en el skill
```

## 3. La sección que lo causa

En «Macros atómicos», la nota de `componentLink` dice cómo hacer un enlace, pero
no qué icono lleva un enlace externo:

> `componentLink` — **NO EXISTE como macro** — usa `<a class="c-link"
> href="...">...</a>` **solo para enlaces dentro de texto o en listas de
> enlaces**. […]

No hay sección de iconos ni de enlaces externos en el skill.

## 4. El texto que debería añadirse

Después de la nota de `componentLink`, una subsección «Enlaces externos»:

```njk
<a href="#" class="c-link" title="Se abre en ventana nueva" target="_blank">enlace en ventana nueva<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" height="0.8em" width="0.8em" class="inline-block mx-xs no-underline align-baseline" aria-hidden="true" focusable="false" role="presentation"><g><path fill="currentcolor" fill-rule="evenodd" d="M7.428571428571428 0.5714285714285714c-0.6311885714285713 0 -1.1428571428571428 0.5116742857142856 -1.1428571428571428 1.1428571428571428 0 0.6311771428571428 0.5116685714285714 1.1428571428571428 1.1428571428571428 1.1428571428571428h4.098057142857143L0.9061634285714285 13.477599999999999c-0.4463131428571428 0.4462857142857143 -0.4463131428571428 1.1699428571428572 0 1.6162285714285711 0.4463165714285714 0.4462857142857143 1.1699279999999999 0.4462857142857143 1.616248 0L13.142857142857142 4.473382857142857V8.571428571428571c0 0.6311771428571428 0.5116571428571428 1.1428571428571428 1.1428571428571428 1.1428571428571428s1.1428571428571428 -0.51168 1.1428571428571428 -1.1428571428571428v-6.857142857142857c0 -0.6311828571428572 -0.5116571428571428 -1.1428571428571428 -1.1428571428571428 -1.1428571428571428h-6.857142857142857Z" clip-rule="evenodd" stroke-width="1"></path></g></svg></a>
```

**Reglas:**

- El SVG va **dentro del `<a>`**, después del texto, con `aria-hidden="true"`,
  `focusable="false"` y `role="presentation"`: es decorativo, el texto ya dice
  «Se abre en ventana nueva» (o el `title`).
- `0.8em`, `viewBox="0 0 16 16"`, `fill="currentcolor"`,
  `fill-rule/clip-rule="evenodd"`. No cambiar el `path`.
- Clases del SVG: `inline-block mx-xs no-underline align-baseline`. El
  `no-underline` evita el subrayado suelto del enlace; `mx-xs` (0.25rem) separa
  del texto.
- No usar un icono de caja, ni `role="img"`, ni un `stroke` dibujado a mano.
- No es un componente ni una macro: es HTML inline en el `<a>`.

## 5. Restricciones

- No cambiar la librería ni `desy-html`: el SVG es de la documentación, no del
  paquete.
- No crear una macro `componentExternalIcon`: el skill ya dice que
  `componentLink` no existe; el enlace es HTML.
- No tocar `componentCheckboxes` ni el pin.
- Si el enlace no es externo (no abre ventana nueva), no lleva el icono.

## 6. Cómo se valida

- [x] **Desk check:** el SVG pegado en el skill es idéntico al de la doc
      (`viewBox="0 0 16 16"`, `0.8em`, `fill="currentcolor"`, `evenodd`,
      `role="presentation"`).
- [x] En `desy-skills-test`, sobre el worktree del cambio:
      `npm run run -- --skill implement-component --case boton-primario --skills-local <ruta de desy-skills> --n 2`
- [x] **PASA sostenido**: ejecuciones 14 y 15 con `--skills-local` y 16 y 17
      contra el pin `1c472ba`: **EXCELENTE** las cuatro, flujo con
      `implement-component`, sin fallos. El Caso no tiene un enlace externo, así
      que es no-regresión.
- [ ] La medida directa del punto E exigiría un Caso nuevo (una página con un
      enlace `target="_blank"`). No entra en esta Petición.

## 7. Skills sugeridos para el agente

- `desy-implement-component`
- `desy-implement-layout-patterns` (para el contenedor del enlace, si aplica)
- `desy-validate-accessibility` (para el `aria-hidden`/`focusable`)

## 8. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No cambiar el ejemplo de `componentCheckboxes` ni el de `componentLink`.

## 9. Declaración de cierre (la rellena el agente que aplica)

**Aplicada y mergeada.** PR #54, merge `1c472ba`. Medida con `--skills-local`:
ejecuciones 14 y 15, **EXCELENTE** las dos. Regresión contra el pin `1c472ba`:
ejecuciones 16 y 17, **EXCELENTE** las dos, flujo con `implement-component`, sin
fallos. `bump-pin` a `1c472ba` hecho.
