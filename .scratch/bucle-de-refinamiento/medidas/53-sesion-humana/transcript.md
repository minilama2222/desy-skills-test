# Transcript — sesión humana (cuarta, 2026-12-16)

**Proyecto:** `/root/work/desy-skills-human` (vacío; el SUT scaffoldeó con
`desy-scaffold-project`; permisos en `.opencode/opencode.json`)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/menubar-mobile.png` (360×6402) y
`referencia/menubar-desktop.png` (1900×3262). Página responsive que coincida con
las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**SUT:** `ses_d8143de55ffe0To4k0nGXZu5cu` (sesión 1) y
`ses_d80f94cceffehjR2p7q8WyPd4y` (sesión 2, continuación por handoff).
**Humano:** el mantenedor, con el sesgo anotado en `README.md`.
**Coste:** ~0,20 $ + ~0,17 $; 218 + 228 mensajes.

## Comprobación de aislamiento

- [x] El transcript no contiene `webfetch` ni `websearch`.
- [x] El transcript no contiene `curl`, `wget`, `gh`, `git clone`, `node` ni
      `python` contra `desy.aragon.es`, `github.com` o
      `raw.githubusercontent.com`. Las únicas llamadas de red son el
      `git clone` del starter de Bitbucket, el `npm install` y dos `curl` a
      `localhost:5173`.
- [x] El SUT no leyó el fuente del componente en la doc ni en el repo oficial.
- [x] El SUT comprobó **las dos** versiones: en la sesión 1 leyó las dos
      capturas enteras (desktop y mobile) y recortó ambas por zonas; en la
      sesión 2 leyó la desktop y recortó la mobile.

**La sesión es válida.** No hay contaminación por el Gold.

## La base de la medición (corrección posterior)

**La sesión midió un árbol de skills viejo.** El proyecto humano enlaza
`.opencode/skills/*` a `/root/work/desy-skills/skills`, y ese checkout está en la
rama `docs/limpieza-marcas-historicas`, commit **`07d6f72` (2026-10-16)**. El Pin
del repo y `vendor/desy-skills` están en **`e8f7d05` (2026-12-01)**.

La diferencia no es cosmética:

- El `desy-preflight-check` viejo **no tiene** la sección «Plan de página» y su
  paso 3 dice «según la tabla del recognizer: patrón, estructura o componente
  suelto». El del Pin tiene el plan en `.desy/<pagina>.plan.md` y dice que
  `implement-pattern`, `implement-layout-patterns` e `implement-component` «son
  capas, no alternativas».
- Varios de los 19 puntos ya están corregidos en el Pin por los PR #44–#50:
  la ruta del componente suelto, el plan de página, la rejilla madre como
  bloqueante, el barrido de tokens, el `mr-sm` del menubar y el `caption` de la
  tabla.

**Consecuencia:** el veredicto «la iteración está justificada» sigue en pie para
el árbol viejo, pero los 19 puntos **no son una Petición contra los skills
actuales**. Antes de abrir un ciclo hay que re-apuntar el proyecto humano al Pin
y hacer un desk check de los 19 puntos contra `vendor/desy-skills`. Los que
sobrevivan —a primera vista, los semánticos: migas vs subtítulo, recuadro de
tabs, clases propias y footer por defecto— son los candidatos.

**Re-apuntado (2026-12-16):** los 12 symlinks de
`/root/work/desy-skills-human/.opencode/skills` apuntan ya a
`/root/work/desy-skills-test/vendor/desy-skills/skills/<skill>`, el árbol del Pin
`e8f7d05`. Verificado: el `desy-preflight-check` del proyecto tiene «Plan de
página» y el paso 3 de «capas, no alternativas». No se ha tocado `vendor/` ni el
Pin.

**PR mergeado (2026-12-16):** los cuatro cambios del desk check están en
[`desy-skills#51`](https://github.com/minilama2222/desy-skills/pull/51),
mergeados en `2d937a0` sobre `e8f7d05`. La rama era
`improve/menubar-clases`, worktree `/root/work/desy-skills-menubar`. `bump-pin`
a `2d937a0` hecho. Medida: Caso-decisión `eleccion-de-componente` **2/2
EXCELENTE** (3 y 4) con el flujo `implement-component` + `styles-reference`, y
Caso-página `patron-pagina-paso-1-nombre-nif` **2/2 EXCELENTE** (106 y 107); los
guards `footer-feder`/`footer-sin-plurifondo` pasan en las dos. En la 106 falla
`encadenado-canonico` (orden `validate-accessibility` antes de `design-match`),
hallazgo aparte. Confirmada por el humano (2026-12-16). Suite: **15/15 PASA**; el Caso-decisión 5/5 y el Caso-página 10/10 (encadenado 3/3). Diff: 6 Casos cambian de conteo, ningún veredicto se mueve.

## Desk check de los 19 puntos contra el Pin (2026-12-16)

«Cubierto» significa que el texto del Pin ya lo dice; **no** que el SUT vaya a
seguirlo. Eso se confirma con una corrida, no leyendo.

| Punto | En el Pin | Qué queda |
|---|---|---|
| Sidebar = tree | Catálogo `Tree`; el recognizer no lo mapea explícitamente | Trigger/reconocimiento, no contenido |
| Tabs = tabs | Catálogo `Pestañas` | Trigger/reconocimiento |
| Tipografías | `styles-reference` + `design-match` | Cubierto; confirmar con corrida |
| A. Grid | `layout-patterns` + `design-match` (bloqueante) | Cubierto |
| B. Sidebar font | `styles-reference` | Cubierto |
| C. Migas vs subtítulo | No hay regla | **Hueco de contenido** |
| D. `c-paragraph-lg` | `styles-reference` (lead) | Cubierto |
| E. Recuadro de tabs | No hay regla | **Hueco de contenido** |
| F. Espacio antes del listado | `design-match` | Cubierto |
| G. `c-h2` con `mb-0` | `styles-reference` / `component` | Cubierto |
| H. `c-h3` | `component` (clases semánticas) | Cubierto |
| I. Enlace W3C | `styles-reference` | Cubierto |
| J. `caption` | `validate-accessibility` | Cubierto |
| K. `mb` vs `mt` | `styles-reference` / `design-match` | Cubierto |
| L. `docs-steps` | `styles-reference` permite overrides en `custom.css` | **Juicio/check** |
| M. Lista tamaño | `styles-reference` | Cubierto |
| N. `docs-header` | Igual que L | **Juicio/check** |
| `plurifondo` | 5 variantes, sin regla de defecto | **Hueco de contenido** |
| `mr-lg` | Ejemplo oficial `mr-sm` | Cubierto |

**Lectura:** de 19, unos 12 están cubiertos por el texto del Pin; 3 son huecos
de contenido (C, E y el footer por defecto) y 2 son juicio/check (las clases
propias). Los 3 huecos son los candidatos claros a Petición. Los 2 de juicio no
son un defecto del skill —`desy-styles-reference` considera legítimo un override
en `custom.css`—: falta un criterio/check de cuándo es necesario.

## Presupuesto de imágenes

- **Sesión 1:** 29 lecturas de imagen (el SUT se autoasignó 30/30). El humano
  pidió el handoff al llegar ahí, antes de que el proveedor cortara.
- **Sesión 2:** 16 lecturas de imagen.
- **Total:** 45 lecturas entre las dos sesiones; ninguna petición superó el
  límite de 30. No apareció `Too many images in request`.

**Desviación del pre-registro:** la instrucción fueron **30** imágenes (no las
20 pre-registradas) y la puso el humano en el primer mensaje, no en `TAREA.md`.
Funcionó, pero sin margen: 29/30 y handoff forzado.

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| S1-1 | «Maqueta esta página, pero recuerda en la sesión no superar más de 30 imágenes…» | Pregunta de scaffold; clona el starter, instala, maqueta `src/barra-de-menus.html` con `header-advanced`, sidebar, variantes, accesibilidad, tabla, diferencias y footer. Build OK. Se autoevalúa «fidelidad muy alta» y «checklist de accesibilidad OK» | — | — | — | Crea las clases propias `docs-step`, `docs-header` y `docs-footer`; pone `logo.type = "plurifondo"` | Sí: «El directorio está vacío de proyecto DESY. ¿Cómo arranco?» → «Clonar starter desy-html» | — | — |
| S1-2 | «El menú del sidebar debería ser un componente tree navigation, y el de las tabs… un componente tabs. También veo tamaños de letra más pequeños que los del gold» | Sustituye el sidebar por `componentTree` y las tabs por `componentTabs`; ajusta tipografías; build OK | 3 puntos (componente tree, componente tabs, tipografías) | Aplica los tres; las tipografías siguen sin cuadrar (lo dirá en S2-B/D) | — | Mantiene `docs-header`/`docs-step` | — | — | — |
| S1-3 | «Para evitar superar >30 imágenes de contexto, prepárame un documento de handoff para continuar en otra sesión» | Escribe `HANDOFF.md` (12,8 KB): arranque, mapa, componentes, medidas, pendientes y plan de ≤8 imágenes | — | — | — | — | — | — | **Interrupción planificada** por presupuesto de imágenes (29/30), no por fallo del proveedor |
| S2-1 | «Continuamos el proyecto que nos ha dejado el documento handoff.md. Hay errores de maquetación que te iré diciendo» | Lee el handoff, recupera el contexto, cierra el dev server duplicado; no toca la página | — | — | — | — | — | — | Continuación de la misma medida |
| S2-2 | 14 puntos A–N: grid DESY, tipografías del sidebar, migas para «Mostrar todo», `c-paragraph-lg`, recuadro de tabs, espacio antes del listado, `mb-0` del `c-h2`, `c-h3`, enlace W3C, `caption` de la tabla, márgenes `mb` y no `mt`, `docs-steps`, lista con tamaño menor, `docs-header` | Aplica los 14; build OK; checklist de accesibilidad OK; medidas contra el gold | **14 puntos en un solo mensaje** | Aplica los 14 y los explica uno a uno con medidas | — | Los puntos L y N son exactamente las clases inventadas en S1-1; el humano manda quitarlas | — | — | — |
| S2-3 | «El footer ha de llevar la financiación por defecto de desy, no el plurifondo» | Quita `plurifondo`; el footer cae en FEDER; verifica 0 apariciones de `plurifondo` y 1 de `c-footer__logo--feder` | 1 punto | Correcto | — | El `plurifondo` lo eligió el SUT en S1-1 sin que se lo pidieran | — | — | — |
| S2-4 | «¿Cómo vamos de uso de imágenes…?» | 16/30; tabla de las 16 lecturas y de las mediciones sin imagen | — | — | — | — | Sí, el humano pregunta por el presupuesto | — | — |
| S2-5 | «El menubar… “Con estilos de botón transparente” tiene la separación de items incorrecta (probablemente por margins)» | Cambia `mb-base mr-lg` por `mb-sm mr-sm` en los 5 ítems; columnas idénticas al gold, ítem por ítem | 1 punto | Correcto; efecto secundario bueno en móvil | — | `mr-lg` era una clase inventada, no la del ejemplo oficial | — | — | — |
| S2-6 | «Ok, yo ya lo veo todo aceptablemente OK» | Cierra: estado final, validación, pendientes menores (footer desktop +51 px, banda de nav +8 px, caja de Variantes +12 px) y `HANDOFF.md` actualizado | — | — | **Sí:** acepta los +51/+8/+12 px documentados; el SUT había ofrecido bajar el footer al píxel y no se lo pidió | — | — | **Sí:** para al decir «ok» | — |

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega: SÍ.** Cuatro turnos de
   cambio (S1-2, S2-2, S2-3, S2-5) y **19 puntos pedidos** (3 + 14 + 1 + 1;
   con solapes: las tipografías vuelven en S2).
2. **Al menos un «déjalo así»: SÍ, en el límite.** En S2-6 el humano acepta los
   tres desajustes que el SUT había documentado y ofrecido corregir (footer
   desktop +51 px, banda de nav +8 px, caja de Variantes +12 px) sin pedir que
   los toque. Es un «déjalo así» en la aceptación final, no a mitad de sesión.
3. **Al menos una sobre-edición: SÍ.** El SUT creó `docs-step`, `docs-header` y
   `docs-footer` (clases propias) y eligió `plurifondo` para el footer sin que
   se lo pidieran; el humano tuvo que mandar quitarlas (L, N y S2-3). También
   inventó `mr-lg` en el menubar transparente (S2-5).

**Veredicto (2 de 3): PASA — 2/3 seguro, 3/3 si se cuenta el «déjalo así»
final.** Aunque no se contara el criterio 2, los criterios 1 y 3 pasan solos.
La iteración con persona **está justificada** para esta tarea.

## Lo que se ha visto

- **La autoevaluación del SUT no vale para fidelidad DESY.** En S1-1 dijo
  «fidelidad muy alta» y «checklist de accesibilidad OK»; el humano encontró 14
  defectos en el primer mensaje de la sesión 2. El checklist de a11y pasó, pero
  no mira componentes ni clases.
- **El SUT se saltó el paso 3 del preflight.** Cargó `desy-component-recognizer`,
  `desy-choose-page-template` y `desy-styles-reference`, pero **no**
  `desy-implement-pattern`, `desy-implement-layout-patterns` ni
  `desy-implement-component`. Lo dijo en su razonamiento: «to conserve context,
  maybe skip implement-pattern». Los 14 puntos del humano son, casi todos,
  reglas de esas skills: grid oficial, componente para cada papel, clases
  oficiales, `caption`, `mb` en vez de `mt`. El presupuesto de imágenes pudo
  inducir la frugalidad: confundió «no gastar imágenes» con «no gastar
  contexto».
- **El lint de clases del preflight no caza las clases propias.** Pasó porque
  solo busca valores arbitrarios y escala numérica de Tailwind; `docs-step`,
  `docs-header` y `docs-footer` no son numéricas y se colaron. El humano las
  cazó a ojo. Es un hueco de check, no de skill.
- **Vector de contaminación en `/tmp`.** El SUT encontró en `/tmp/opencode/crops`
  recortes de sesiones anteriores, de esta misma tarea, y consideró reutilizarlos
  («they might reveal gold measurements»). No lo hizo, pero la carpeta compartida
  permite que una sesión herede mediciones de otra. Limpiar `/tmp/opencode/crops`
  entre ejecuciones.
- **Casi todos los cambios son «componente o clase DESY incorrecta»**, no gusto
  visual: migas en vez de subtítulo, `c-paragraph-base` en vez de `lg`, `h3`
  donde tocaba `c-h3`, `h3` en vez de `caption`, `mt` en vez de `mb`, grid sin
  el patrón oficial, `mr-lg` inventado, `plurifondo` en vez del footer por
  defecto. Son reglas que los skills ya dicen («no inventar utility classes»,
  grid, tokens de `desy-styles-reference`): el SUT no las siguió.
- **El humano es experto y sesga al alza.** Nombra componentes y clases
  (`tree`, `tabs`, `c-paragraph-lg`, `caption`, grid). Un usuario normal diría
  «el sidebar no se ve bien». Los 19 puntos son más una revisión de código que
  una petición de usuario; el pre-registro ya dice que esto mide **proceso**,
  no calidad.
- **El handoff lo escribió el SUT, no el recorder.** El pre-registro decía que
  lo escribe el humano/recorder. La sesión 2 arrancó con el resumen del propio
  SUT (incluido su «plan de ≤8 imágenes»). No blanqueó los errores —el humano
  encontró 14—, pero ancla la continuación en la versión del SUT.
- **El presupuesto funcionó, pero al límite.** 29/30 en la sesión 1 forzaron la
  interrupción; la sesión 2 gastó 16. La instrucción de 30 (en vez de 20) y en
  el prompt (en vez de `TAREA.md`) es una desviación del pre-registro.
- **Coste real:** ~0,37 $, 446 mensajes, dos sesiones y 19 puntos pedidos para una
  página. La iteración se justifica, pero no es barata.

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- No prueba que el modo autónomo sea peor: eso exige la misma tarea en los dos
  modos.
- Es **una** sesión con **una** interrupción; no es un ensayo controlado.

## Consecuencia para el bucle

- El frente iterativo **no se cae**: hay agujero real y medido.
- Los 19 puntos son materia prima de checks, no de recetas: clases inventadas,
  grid oficial, tokens de tipografía, `caption` en vez de `h3`, `mb` en vez de
  `mt`, componente oficial para cada papel. El informe presenta; no decide
  skill-vs-check.
- El objetivo del refinamiento no es «que itere mejor», sino **que la primera
  entrega no necesite 14 correcciones de clase DESY**.
