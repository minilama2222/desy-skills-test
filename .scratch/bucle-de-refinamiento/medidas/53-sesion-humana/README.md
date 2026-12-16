# Sesión humana — pre-registro

**Fecha:** 2026-12-14
**Estado:** primera y segunda ejecuciones **contaminadas**; tercera **fallida**
por referencia solo mobile; cuarta **válida** (2026-12-16): pasa 2 de 3 (3 de 3
si se cuenta el «déjalo así» final). Ver `transcript-contaminado.md` y
`transcript.md`.
**Origen:** grill del 2026-12-14 (preguntas 8, 10, 13 y 14).
**Para qué:** decidir si el flujo iterativo con persona es un agujero real
**antes** de construir nada multi-turno.

## Por qué

No hay ni una sola sesión humana registrada en el repo: lo que hay son
aprobaciones de gate y lanzamientos de suite. Los prompts de los Casos ya son
sintéticos; poner encima un revisor guionizado sería ficción sobre ficción.

## Quién

El mantenedor, haciendo de usuario. **Sesgo anotado:** conoce los skills y sabe
lo que deberían hacer. Por eso la sesión mide **proceso**, no calidad: la
calidad ya la mide la suite.

## Reglas

1. Skill que **no** estés refinando; tarea **real y pendiente** del backlog.
2. No abrir el `SKILL.md` ni los `checks.json` antes ni durante.
3. No arreglar nada a mitad: la sesión es medición, no trabajo.
4. Apuntar literal: cada petición, cada «déjalo así», cada vez que toque algo
   que no pediste, cada vez que pregunte.
5. La sesión acaba cuando la tarea se acepta o se abandona, o a las **5
   peticiones de cambio**, lo que llegue antes. **Sin tope de reloj.** Las
   interrupciones se anotan, no se evitan: el uso real está interrumpido.

## Qué se apunta

| Campo | Ejemplo |
|---|---|
| Petición 1 | «maqueta esta página» |
| Entrega 1 | qué hizo |
| Cambio 1 | «el h1 es demasiado grande» |
| Respuesta | qué tocó (diff) |
| «Déjalo así» | qué discrepancia aceptaste sin tocar |
| Sobre-edición | qué tocó que no pediste |
| Pregunta | si preguntó y qué |
| Parada | si paró al decir «ok» |
| Interrupción | cuándo y qué pasó al volver |

## Cómo se lee (fijado antes de correr)

Cuenta como agujero real si pasan **2 de estas 3**:

1. **≥2 cambios** pedidos después de la primera entrega.
2. Al menos un **«déjalo así»**.
3. Al menos una **sobre-edición**.

Si no pasan 2, la iteración **no está justificada** y el frente se cae. Si sale
ambiguo, también: el defecto es «aún no justificado».

## Qué NO prueba

- No prueba la calidad del artefacto: eso es la suite.
- No prueba otro modelo ni otra persona.
- No prueba que el modo autónomo sea peor: eso exige la misma tarea en los dos
  modos, y es otra medida.

## Primera ejecución (2026-12-15): contaminada

Tarea real: maquetar la página de inicio con secciones en
`/root/work/desy-skills-human`. El SUT recibió **una sola petición** y entregó en
~6,5 minutos; el humano la aceptó como visualmente idéntica.

**Pero la sesión no vale:** el `TAREA.md` incluía la URL del patrón, y el SUT hizo
`webfetch` del `.html.md` y `curl` del HTML original, y lo leyó por trozos. Midió
«adaptar el Gold al starter», no «maquetar solo con una referencia visual». El
registro crudo queda en `transcript-contaminado.md`; el recuento de criterios
**no cuenta** como resultado.

**Causa:** el `TAREA.md` lo escribió el recorder con la URL. La intención del
pre-registro era visual-only; la URL sobraba.

## Segunda ejecución (2026-12-15): contaminada

SUT `ses_d84f5f0b4ffe8FS0a2W70vYEPw`. Sin URL en `TAREA.md`, con la regla «no
busques la página original ni su código». Aun así, el SUT buscó el fuente Gold
por otra vía y lo usó: `curl` a `raw.githubusercontent.com/gorilas/desy.aragon.es`
y `gh api` a `repos/gorilas/desy.aragon.es/contents/...` para bajar los patrones
(`cards-misma-altura`, `titulo-acciones-de-pagina`,
`acciones-de-pagina-buscar-en-el-sitio`, `cards-a-secciones-principales`), y los
copió a `src/templates/includes/`. Su resumen lo dice: «He reutilizado los
patrones oficiales de DESY».

**Causa de fondo:** la página es un **patrón documentado**; `desy-implement-pattern`
manda usar el patrón oficial, y el starter no traía esos ficheros. La regla «solo
la captura» choca con el skill. **No cuenta** para la pregunta visual-only.

## Tercera ejecución (2026-12-15): fallida por la referencia

Dos intentos con el componente menubar y **una sola captura**, de 360×6402
(mobile):

- `ses_d84a307d5ffeGQZrwAGieTQatg`: 3 peticiones («maqueta esta página»,
  «continúa», «haz build»). Construyó la página y la enseñó, pero **sin
  referencia desktop**: el experimento no mide la maquetación responsive.
- `ses_d8496fad9ffeHJ0mh1O7XhKbXa`: llegó a la comparación final a 360 px y se
  detuvo con `finish=error` por el límite del proveedor («Too many images in
  request: 31 > 30»). El aislamiento era limpio: solo el `git clone` del starter.

**Causa:** la referencia era solo mobile. El SUT no podía saber cómo se ve la
página a 1900 px.

## Cuarta ejecución (2026-12-16): válida

Proyecto reseteado **vacío**: solo `TAREA.md`, `referencia/menubar-mobile.png`
(360 px), `referencia/menubar-desktop.png` (1900 px) y los skills. La tarea pide
una página **responsive** que coincida con **las dos**. El SUT scaffoldeó con
`desy-scaffold-project`; `.opencode/opencode.json` permite clonar e instalar el
starter (`git clone` de Bitbucket y `npm install`) pero deniega `webfetch`,
`websearch`, `curl`, `wget`, `gh`, `npx`, `node`, `python` y las aperturas de
`agent-browser` contra `desy.aragon.es`, `github.com` y
`raw.githubusercontent.com`.

**Resultado:** `ses_d8143de55ffe0To4k0nGXZu5cu` (sesión 1) y
`ses_d80f94cceffehjR2p7q8WyPd4y` (sesión 2, continuación por handoff). El
aislamiento está limpio: solo el `git clone` del starter, `npm install` y dos
`curl` a `localhost`. El SUT miró las dos capturas. Gastó 29/30 imágenes en la
sesión 1 —el humano pidió el handoff antes de que el proveedor cortara— y 16 en
la segunda; ninguna petición superó el límite.

**Recuento: 2/3 seguro (3/3 si se cuenta el «déjalo así» final).** Cuatro turnos
de cambio y 19 puntos pedidos; sobre-edición clara (clases `docs-step`,
`docs-header`, `docs-footer` y el `plurifondo` del footer); «déjalo así» en la
aceptación de los +51/+8/+12 px documentados. **La iteración está justificada.**
El detalle, en `transcript.md`.

**Causa principal de los 19 puntos:** el SUT se saltó el paso 3 del preflight
(`desy-implement-pattern`, `desy-implement-layout-patterns`,
`desy-implement-component`) para «conservar contexto»; los defectos son casi
todos reglas de esas skills (grid, componente por papel, clases oficiales,
`caption`, `mb`). El lint de clases del preflight no caza clases propias
(`docs-step`, `docs-header`), solo la escala numérica de Tailwind.

**Corrección de base (2026-12-16):** la sesión midió el checkout
`/root/work/desy-skills` en `07d6f72` (2026-10-16), **no** el Pin `e8f7d05`
(2026-12-01). El preflight viejo no tiene el «Plan de página» y su paso 3 es más
ambiguo; el del Pin sí. Varios de los 19 puntos ya están corregidos por los PR
#44–#50 (ruta del componente suelto, plan, rejilla madre, tokens, `mr-sm`,
`caption`). El veredicto sigue en pie para el árbol viejo, pero **los 19 puntos
no son una Petición contra los skills actuales**. El proyecto humano ya está
re-apuntado al Pin (`vendor/desy-skills/skills`) y el desk check deja **3 huecos
de contenido** (migas vs subtítulo, recuadro de tabs y footer por defecto) y **2
de juicio/check** (clases propias). Detalle en `transcript.md`.

**PR:** los cuatro cambios están en
[`desy-skills#51`](https://github.com/minilama2222/desy-skills/pull/51),
**mergeados** en `2d937a0` (2026-12-16). `bump-pin` a `2d937a0` hecho. Medida:
Caso-decisión `eleccion-de-componente` **2/2 EXCELENTE** (3 y 4) y Caso-página
`patron-pagina-paso-1-nombre-nif` **2/2 EXCELENTE** (106 y 107); los guards del
footer pasan en las dos. En la 106 falla `encadenado-canonico` (orden de
`validate-accessibility` y `design-match`), hallazgo aparte. Confirmada por el humano
(2026-12-16). Suite: **15/15 PASA**; el Caso-decisión 5/5 y el
Caso-página 10/10 (encadenado 3/3). Diff: 6 Casos cambian de conteo, ningún
veredicto se mueve.

**Desviaciones anotadas:** la instrucción del presupuesto fueron 30 imágenes (no
20) y la puso el humano en el prompt, no en `TAREA.md`; el handoff lo escribió el
SUT, no el recorder. No invalidan la sesión, pero acotan lo que mide.
