# Acciones repetidas, listas y jerarquía de encabezados en la prosa de accesibilidad

**Ficheros destino:** `skills/desy-validate-accessibility/SKILL.md`
(«Checklist WCAG 2.2 AA por categoría de componente»: «Botones», una sección
nueva «Listas y elementos repetidos» y otra «Jerarquía de encabezados»).
Cross-ref en `skills/desy-implement-layout-patterns/SKILL.md` («Cards grid
(misma altura)») y en `skills/desy-implement-component/SKILL.md` (la línea de
`componentCard`).

**Origen:** la sesión humana 6 (`inicio-de-portal`,
[`medidas/60`](../medidas/60-sesion-humana-6/README.md)). El SUT dejó sin
contexto el «Más» del card lateral y los cuatro «Ver más» de «Cuida tu salud»;
puso las dos cards de Actualidad en `<div>` en vez de `<ul><li>`; y usó un
`h2.c-h3` para el título del card lateral. El mantenedor aclaró que las tres
cosas son reglas generales de accesibilidad, no caprichos del gold.

**Estado:** aplicada — PR #61 mergeado en `improve/card-caller` y llevado a
`main` en #62 (`48e7a69`); pin `48e7a69`.

---

## 1. El cambio, en una frase

Que `desy-validate-accessibility` explique, con precisión y sin depender de un
ejemplo concreto, **cómo dar contexto a las acciones repetidas**, **cuándo
agrupar elementos en una lista** y **cómo funciona la jerarquía de encabezados
en DESY** (incluido el `h2` del header antes del `h1` del contenido).

## 2. Por qué (evidencia)

- El gold de `inicio-de-portal` usa
  `aria-labelledby="boton-card-a titulo-card-a"` en «Más» y
  `aria-describedby="titulo-card-boton-N"` en los cuatro «Ver más». El SUT no
  puso ninguno: un lector de pantalla oye cinco «Más/Ver más» sin saber a qué
  card van.
- El gold agrupa las dos cards de Actualidad en
  `<ul class="space-y-lg"><li>`; el SUT usó `<div class="mt-lg">`. La lista da
  al lector el número de elementos y la posición; la pila de `<div>` no.
- El SUT usó `h2.c-h3` para el título del card lateral; el gold `h3.c-h3`. No
  es un fallo automático: el `h2` del header/navegación antes del `h1` del
  contenido está permitido, y una card hermana de las secciones puede ser
  `h2`. Lo que la skill no dice es la regla completa, y por eso la decisión
  queda al azar.

## 3. El texto propuesto

### En «Botones»

Añadir:

> - [ ] Si el texto es genérico y se repite («Ver más», «Más», «Leer más»,
>   «Ver detalle»), el nombre accesible incluye el título del elemento que
>   abre. Dos formas válidas:
>   - `aria-labelledby="<id-del-boton> <id-del-titulo>"`: el nombre pasa a ser
>     «Ver más Título de la card». Incluye el `id` del propio botón para no
>     perder el texto visible (WCAG 2.5.3, «Label in Name»).
>   - `aria-describedby="<id-del-titulo>"`: el nombre sigue siendo «Ver más» y
>     la descripción añade «Título de la card».
> - [ ] El destino es el título **padre** de la acción: el `h3` de la card, el
>   `h2` de la sección o el título del grupo. No apuntes al `h1` de la página ni
>   a un texto genérico.
> - [ ] No uses un `aria-label` fijo para esto: se desincroniza del título
>   visible y duplica texto. Si el botón no tiene título padre, dale un nombre
>   propio («Ver detalle de la noticia»).

### Nueva sección «Listas y elementos repetidos»

> ### Listas y elementos repetidos
>
> - [ ] Un conjunto de elementos iguales (cards de noticias, accesos, items de
>   una rejilla, enlaces de un listado) va en `<ul>` con un `<li>` por elemento,
>   aunque cada elemento sea un `<div>` o un macro.
> - [ ] La rejilla se aplica al `<ul>` (`class="grid …"`), no a un `<div>` que
>   envuelva `<li>` sueltos.
> - [ ] Si el CSS impide la lista (por ejemplo, `display: contents` que rompa el
>   grid), conserva el papel con `role="list"`/`role="listitem"` y documenta la
>   excepción.
> - [ ] No uses una pila de `<div>` hermanos para una colección: el lector de
>   pantalla pierde el número de elementos y la posición («3 de 7»).

### Nueva sección «Jerarquía de encabezados»

> ### Jerarquía de encabezados
>
> - [ ] Un solo `h1` en el contenido: el título de la página.
> - [ ] `h2` para las secciones del contenido; `h3` para los títulos de card o
>   de item dentro de una sección.
> - [ ] El `h2` del header/navegación (nombre de la app, «Menú principal»)
>   puede ir antes del `h1` del contenido: es otra zona y no rompe la jerarquía.
>   No lo cuentes como un `h2` huérfano.
> - [ ] Un título de card que sea hermano de una sección (no está dentro de
>   ella) puede ir en `h2` si la card es una sección de primer nivel; si es una
>   card más de una colección, va en `h3`. No saltes de `h1` a `h3` sin un `h2`
>   que agrupe.

### Cross-refs

- En `desy-implement-layout-patterns` → «Cards grid (misma altura)»: una línea
  que recuerde que la rejilla de cards va en `<ul>/<li>` y que las acciones
  repetidas necesitan contexto (enlace a `desy-validate-accessibility` →
  «Botones»).
- En `desy-implement-component` → la línea de `componentCard`: si el botón de la
  card tiene texto genérico, pasarle `aria-labelledby` o `aria-describedby` al
  título; el detalle vive en `desy-validate-accessibility`.

## 4. Restricciones

- **No elegir una sola forma.** `aria-labelledby` y `aria-describedby` son
  válidas; la skill explica la diferencia y deja elegir. No convertir
  `aria-describedby` en obligatorio ni al revés.
- No exigir `<ul>` cuando el CSS lo impide; la excepción con
  `role="list"`/`role="listitem"` es parte de la regla.
- No decir que un `h2` antes del `h1` es un error: en DESY el header lo hace.
- No duplicar la regla en tres skills: el detalle en
  `desy-validate-accessibility`; en las otras dos, una línea y un enlace.
- No tocar los macros ni los Casos; es prosa.

## 5. Cómo se valida

- [ ] **Desk check:** las tres secciones existen, con los ejemplos y las
      excepciones; los cross-refs apuntan a anclas reales.
- [ ] **Medida:** la próxima sesión humana con cards repetidas (o un Caso que
      compruebe `aria-labelledby`/`aria-describedby` y `<ul>/<li>`) debe usar
      contexto en las acciones y lista en la colección.
- [ ] **No romper:** `card-con-boton` sigue pasando `boton-contexto`; el
      `card-icono` no cambia.

## 6. Skills sugeridos para el agente

- `desy-validate-accessibility`
- `desy-implement-layout-patterns`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir un catálogo nuevo ni un ejemplo largo de card.
- No convertir la excepción del `h2` del header en una regla general para
  cualquier `h2` antes del `h1`.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada y mergeada: PR #61 (`improve/card-caller`) y #62 (main `48e7a69`);
pin `48e7a69`.

- **Acciones repetidas y `boton-contexto`:** el Caso `card-con-boton --n 2`
  contra el pin da **2/2 EXCELENTE**; las dos ejecuciones pasan
  `boton-contexto` con `aria-labelledby`. El Caso acepta también
  `aria-describedby` desde el assert `contiene_alguno`, que es la forma del
  gold de `inicio-de-portal`.
- **Listas y jerarquía:** la prosa está en el pin, pero no se ha medido en una
  página; la próxima sesión humana con cards repetidas es su medida natural.
  No se toca ningún Caso por estas dos reglas.
