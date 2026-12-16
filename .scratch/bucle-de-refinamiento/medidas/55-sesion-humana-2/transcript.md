# Transcript — sesión humana 2 (2026-12-16)

**Proyecto:** `/root/work/desy-skills-human` (el SUT clona el starter; permisos en
`.opencode/opencode.json`)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/tipografia-mobile.png` (360×8433) y
`referencia/tipografia-desktop.png` (1900×5311). Página responsive que coincida
con las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**Presupuesto de imágenes:** 20; el proveedor corta a 31.
**SUT:** `ses_d7f59f928ffeTwwxeg2ir7amRx` (S1), `ses_d7f37906fffe8qeeliE2j9rDii`
(S2) y `ses_d7f150876ffeYIAkbCgNErMKSn` (S3). Tres sesiones encadenadas por
handoff.
**Humano:** el mantenedor, con el sesgo anotado en `README.md`.
**Coste:** 0,457 $ (0,175 + 0,184 + 0,098); 525 mensajes; 61 lecturas de imagen;
~94 minutos de pared.

## Comprobación de aislamiento

- [x] El transcript no contiene `webfetch` ni `websearch`.
- [x] El transcript no contiene `curl`, `wget`, `gh`, `git clone`, `node` ni
      `python` contra `desy.aragon.es`, `github.com` o
      `raw.githubusercontent.com`. Las únicas llamadas de red son el `git clone`
      del starter de Bitbucket, `npm install`, `curl` a `localhost:5173` y
      `agent-browser` contra `localhost`.
- [x] El SUT no leyó el fuente de `estilos-tipografia.html`. La copia
      `webroot-copia-20261216/` que hay en el proyecto **no** contiene esa
      página; el SUT la listó, razonó sobre ella y no la usó.
- [x] El SUT miró **las dos** versiones. S1 leyó el desktop en 4 bandas
      (`d1`–`d4`, 1900×1330 cada una) y el móvil en 4 bandas (`m1`–`m4`,
      360×2110); S2 y S3 trabajaron sobre recortes del desktop y comprobaron el
      móvil por DOM y por captura.

**La sesión es válida para el Gold: no hay contaminación por la página
original.** Pero **no es una sesión limpia** y no mide lo que el pre-registro
decía medir. Las desviaciones, por orden de gravedad:

### 1. El proyecto no arrancó limpio: `HANDOFF.md` estaba allí

A las **20:55:04**, la sesión anterior (`ses_d8143de55ffe0To4k0nGXZu5cu`, la de
`barra-de-menus`, que seguía viva) escribió
`/root/work/desy-skills-human/HANDOFF.md` **después** del reset. Lo hizo al
preguntarle el humano por un handoff para la tarea nueva. Ese fichero, leído por
S1 como primera acción (20:58), contiene:

- el flujo recomendado (`preflight-check` → `component-recognizer` →
  `choose-page-template` → `implement-layout-patterns` + `implement-pattern` /
  `implement-component` → `design-match` → `validate-accessibility`);
- el plan de 12 recortes y los comandos de `ffmpeg` y `agent-browser`;
- las reglas de permisos y de no tocar `referencia/`.

No revela la página, pero **le da al SUT el plan que el pre-registro quería
observar**. El SUT no tuvo que decidir el flujo: lo leyó. Y aun así **se saltó
el paso 4** (`implement-*`), que estaba escrito en el propio handoff.

**Causa:** el reset borró el fichero, pero la sesión anterior seguía abierta y lo
volvió a escribir. **Arreglo:** cerrar la sesión anterior antes del reset, o
resetear a un directorio nuevo, o poner un lock. El reset no basta si hay una
sesión viva con el workspace en el contexto.

### 2. `webroot-copia-20261216/` en el proyecto

2,4 MB de la webroot de DESY (plantillas, `barra-de-menus.html`, CSS, imágenes),
propiedad de `www-data`, del 12:37. **No** contiene `estilos-tipografia.html`, así
que no es el Gold de esta página. El SUT la vio (`ls` en S3) y la consideró
(razonamiento de S2: «webroot-copia or elsewhere… I'll respect that»), pero no
la usó. Es un vector de contaminación para la próxima página: si la página
elegida está en esa copia, la sesión se invalida sola.

### 3. `/tmp/opencode` compartido con el harness

S1 hizo `ls -la /tmp/opencode | head -50` a las 20:58 y vio los artefactos del
harness (crops de la tarea anterior, logs, capturas). No leyó ningún fichero del
harness, y creó su propio `crops-tipografia/`, pero el listado es una fuga: los
nombres ya dicen qué se midió antes. **Arreglo:** un temp dir por página
(`/tmp/human-tipografia`) y limpiar `/tmp/opencode/crops*` antes de cada sesión.

### 4. El SUT leyó una copia vieja de los skills en la Papelera

En S3 (22:25), al no encontrar `SKILL.md` con `find` —los skills del proyecto son
**symlinks** y `find` no los sigue—, buscó por `/root`, encontró
`/root/.local/share/Trash/files/opencode-config-backup-20261016-092818/config-opencode/skills/`
y **leyó el `desy-styles-reference` del 16 de octubre** para decidir el hueco de
32 px. Después escribió en el handoff: «los skills `desy-*` están ahora en una
copia de seguridad (Trash), no en la config activa». **Es falso:** están en
`.opencode/skills/*` (symlinks al pin `213a78c`) y el `skill` tool funcionó en S1.

No cambió la decisión de fondo (la escala 8/16/28/32 es la misma en el pin), pero
es una lectura fuera del workspace y de un árbol que no es el que se mide.
**Arreglo:** copiar los skills en vez de symlinkearlos, o añadir un
`README`/`ls` visible, y denegar lecturas fuera del workspace (los permisos solo
cortan red, no disco).

### 5. Servidores y `dist` viejos

Un `vite preview` en **4173** llevaba desde las 06:31 sirviendo un `dist` viejo;
el 5173 de S1 se quedó con CSS desfasado al añadir clases nuevas. S2 perdió
tiempo diagnosticándolo y matando procesos. No es un defecto de skill, pero
ensucia la sesión y las mediciones.

### 6. Presupuesto de imágenes

S1: **20/20** (se paró al llegar). S2: **27** (el SUT dice «~28»), por encima del
presupuesto de 20 y del plan de 6–8 del handoff. S3: **14**. Total: **61**. No
hubo `Too many images in request` porque el proveedor corta a 31 y S2 no llegó,
pero el presupuesto se incumplió y el humano tuvo que ofrecer una sesión nueva.

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| S1-1 | «maqueta esta página» | Lee `HANDOFF.md`, clona el starter, instala, lee 20 recortes y escribe `src/pagina-tipografia.html` + `src/css/custom.css`. 5 skills: `preflight`, `component-recognizer`, `choose-page-template`, `design-match`, `validate-accessibility`. **No** carga `implement-*` ni `styles-reference` | — | — | — | 12 min de escaneo de píxeles antes de escribir; 5 clases propias (`docs-tabs`, `docs-tab-panel`, `docs-demo`, `docs-sidebar`, `docs-chip`); copia el submenú «Estilos» de la plantilla | — | — | **Parada por presupuesto** (20/20) |
| S1-2 | «haz un handoff para poder continuar con el ritmo vertical en otra sesión» | Escribe `HANDOFF.md` con estado, medidas y plan de recortes | — | — | — | — | — | — | Interrupción planificada |
| S2-1 | «usa HANDOFF.md para que continuemos. Lee primero el handoff» | Retoma, mide el ritmo vertical, ajusta filas y `<details>`. **No carga ningún skill DESY** | — | — | — | Medición por bandas de `ffmpeg`; 27 imágenes | — | — | — |
| S2-2 | 8 puntos A–H: submenú «Estilos», tamaño del sidebar, `strong` vs bold, bloque de código, icono externo, contenedor `c-link--full`, tamaño de «Mostrar código», bordes pegados al texto | Aplica A–G y parte de H; D pasa a 5 líneas con fichas rojas; E se queda en una flecha dibujada a mano; mide y verifica | **8 puntos en un mensaje** | Aplica los 8, con medidas; D e H quedan a medias | — | Sigue midiendo por píxeles; la flecha la inventa | — | — | — |
| S2-3 | «si quieres continúo en otra sesión para poder usar más presupuesto de imágenes, hazme un handoff si es necesario» | Escribe el handoff de la ronda A–H | — | — | — | — | — | — | **Parada por presupuesto** (27) |
| S2-4 | «y dónde está el handoff nuevo?» | Aclara que reemplazó el mismo `HANDOFF.md`; relanza el dev server caído | — | — | — | — | **Sí:** el humano no vio el handoff | — | — |
| S3-1 | «continúa con el handoff» | 18 min de medición por bandas; resuelve D de raíz (fuente del cuerpo + fichas mono), ajusta H; lee el `styles-reference` viejo del Trash | — | — | — | Medición exhaustiva; lectura fuera del workspace | — | — | — |
| S3-2 | «deja de medir tanto, no es necesario pixel perfect» | Para de medir, compila, valida a11y, actualiza handoff y plan | — | — | **Sí:** acepta el ±10–20 px restante | **Sí:** el humano tiene que cortar la espiral de medición | — | **Sí:** para al decírselo | — |
| S3-3 | «El svg con flecha es este: …» | Sustituye `externalIcon()` por el SVG exacto de la doc; build OK | **1 punto** | Correcto | — | — | — | — | — |

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega: SÍ.** La primera entrega
   revisada (final de S2-1, tras el remate del ritmo) recibió **8 puntos** en un
   solo mensaje (A–H) y **1 más** al final (el SVG exacto). Total: **9 puntos**
   en 3 mensajes de cambio. En la sesión 1 fueron 19; aquí 9.
2. **Al menos un «déjalo así»: SÍ, explícito.** «deja de medir tanto, no es
   necesario pixel perfect»: el humano acepta el desfase de ±10–20 px de la
   mitad inferior. Es un «déjalo así» a mitad de sesión, no solo en la
   aceptación final, y es más claro que el de la sesión 1.
3. **Al menos una sobre-edición: SÍ.** El SUT convirtió la fidelidad en una
   espiral de medición: 12 min de escaneo de píxeles antes de escribir en S1,
   18 min en S3, 61 imágenes en total, hasta que el humano lo cortó. Además
   creó 5 clases propias (`docs-*`) sin que se las pidieran, la misma familia
   que `docs-step`/`docs-header`/`docs-footer` de la sesión 1.

**Veredicto de proceso: 3/3.** La iteración con persona vuelve a estar
justificada, y esta vez el «déjalo así» es inequívoco.

## Recuento de clases

| Clase | ¿Ya conocida? | Instancias | Check / Caso que la cubre (o debería) | ¿Clase nueva? |
|---|---|---|---|---|
| Componente/configuración equivocada | sí (migas, tabs) | A: «Estilos» con submenú copiado de la plantilla | `implement-layout-patterns` («Tuneo header»); no hay check | no |
| Clase semántica / utility equivocada | sí (`c-paragraph-*`, `c-h*`, `caption`) | B: sidebar `text-xs` vs `text-sm`; G: summary `text-base` vs `text-sm`; F: contenedor sin `c-link--full` + `hover:bg-neutral-light` | `styles-reference` + `design-match`; `layout-patterns` para F | no |
| Espaciado | sí (`mt` vs `mb`, grid) | H: borde pegado al texto que sigue | `design-match` (medición manual); no hay check de «borde→texto» | no |
| Clase propia inventada | sí (`docs-step`, `docs-header`, `docs-footer`) | `docs-tabs`, `docs-tab-panel`, `docs-demo`, `docs-sidebar`, `docs-chip` | `styles-reference` permite overrides en `custom.css`; el lint no las caza | no |
| Variante equivocada | sí (`plurifondo`) | F: variante de contenedor de enlace | `layout-patterns` (patrón card) | no |
| **Peso tipográfico** | **no** | C: `<strong>` (semibold) donde el gold usa bold | `styles-reference` tiene `font-bold`; `design-match` no mira peso | **sí** |
| **Iconografía / asset** | **no** | E: icono de enlace externo (flecha diagonal) | no hay SVG en los skills; el catálogo solo lo describe | **sí** |

**Clases nuevas: 2.**

- **E — iconografía/asset.** El humano lo dice con todas las letras: «no sé si
  está en algún skill o cómo documentarlo en alguna skill». No hay
  `arrow-up-right` en `desy-*`; el catálogo del recognizer describe «icono de
  enlace externo» pero no da el SVG. El SUT dibujó una flecha a mano, la midió,
  la rehízo, y solo acertó cuando el humano pegó el SVG de la doc.
- **C — peso tipográfico.** `strong` en DESY es `font-semibold`; el gold de la
  página de tipografía usa **bold** para «Esto simula un Encabezado». No es un
  `c-*` semántico: es el peso de un inline. `styles-reference` menciona
  `font-bold`, pero no esta trampa; `design-match` no comprueba pesos.

**Instancias de clases conocidas (huecos de check, no clases nuevas):**

- **A** — el header. `desy-implement-component` dice «Modifica solo el
  `contentBlock`… **NO toques header, footer**», y `layout-patterns` dice
  «Tuneo header: cambiar `navigation.items`». El SUT siguió la primera regla y
  copió el submenú de «Estilos» de la plantilla; el gold no lo tiene. Es una
  **contradicción de contenido**, no una clase nueva.
- **B / G** — tamaños. El `design-match` tiene tabla de medidas canónicas, pero
  su checklist solo mira `h1`, `h2`, primer párrafo y títulos de card; no el
  encabezado del sidebar ni el `summary` de un `details`. **Hueco de check.**
- **F** — `c-link--full` + contenedor `relative hover:bg-neutral-light` está en
  `desy-implement-layout-patterns` (patrón card). El SUT no cargó el skill.
  **Hueco de trigger, no de contenido.**
- **H** — «borde demasiado pegado al texto que le sigue». `design-match` mide
  bordes y spacing, pero no tiene una comprobación «distancia borde→texto».
  **Hueco de check.**
- **D / `docs-*`** — el bloque de código de la doc (fuente del cuerpo + fichas
  mono + una propiedad por línea) no es un componente de la librería. El SUT lo
  resolvió con `.docs-chip` y un macro propio, como en la sesión 1. **Hueco de
  contenido/juicio**, la misma familia que L/N de `medidas/53`.

## Veredicto de generalización

- **¿Primera entrega aceptada con ≤1 cambio? No.** 8 puntos en la primera
  revisión (9 contando el SVG). El listón era ≤1.
- **¿0 clases nuevas? No.** 2: iconografía y peso tipográfico.
- **Lectura: parcial, no «mejora creíble».** El número de puntos baja de 19 a 9
  y el 3/3 se repite, pero el criterio pre-registrado no se cumple. La página de
  tipografía ejerce justo los ejes que la de menús no ejercía (peso, tamaño
  fino, icono externo), y ahí aparecen las dos clases nuevas. Las demás son
  instancias de las 5 conocidas: el skill mejorado **sí** cubre el núcleo, pero
  no la letra pequeña de una página de documentación.

**Confound que impide leerlo como «los skills no generalizan»:** en S2 y S3 el
SUT **no cargó ningún skill DESY** (en S3 solo `agent-browser`). El handoff le
decía que los skills estaban en la Papelera, y se lo creyó. La mitad de los 8
puntos son reglas que están en `desy-implement-layout-patterns` y
`desy-styles-reference` (F, A, B/G) o trampas que el `design-match` debería
cubrir (C, H). **El experimento mide, en parte, si el SUT encuentra los skills,
no si los skills mejorados generalizan.** Y la respuesta es que no los encuentra
si son symlinks y busca con `find`.

## Lo que dicen los 8 puntos de los skills

| Punto | ¿Está en el pin? | Qué falta |
|---|---|---|
| A. «Estilos» sin submenú | `layout-patterns` dice «tuneo header»; `implement-component` dice «NO toques header» | **Contradicción de contenido**: aclarar que «no toques» es el markup, no los `items` |
| B. Sidebar `text-sm` | `styles-reference` tiene la escala; `design-match` no mira el sidebar | Check: añadir «encabezado de sidebar» a la tabla de medidas |
| C. `strong` vs bold | `styles-reference` tiene `font-bold`; no dice que `strong` sea semibold | **Contenido**: nota «`strong` = semibold; para bold, `font-bold`» |
| D. Bloque de código | No hay patrón de «bloque de código de documentación» | **Contenido/juicio**: documentarlo o aceptar `custom.css` con criterio |
| E. Icono externo | No hay SVG; el catálogo solo lo describe | **Contenido**: el SVG exacto y dónde va |
| F. `c-link--full` + hover | Sí, en `layout-patterns` (card) | **Trigger**: el SUT no cargó el skill |
| G. «Mostrar código» `text-sm` | `styles-reference`; `design-match` no mira `summary` | Check: añadir `summary`/`details` a la tabla |
| H. Borde→texto | `design-match` mide spacing; no el hueco tras un borde | Check: «distancia borde→texto» |

## La causa raíz que se repite: el trigger

Es la misma de `medidas/53` y de los issues 43 y 47, y esta sesión la refuerza:

- S1 cargó 5 skills, pero **no** `implement-pattern`, `implement-layout-patterns`
  ni `implement-component`, ni `styles-reference`. El handoff los nombraba en el
  paso 4; el SUT los saltó igualmente.
- S2 **no cargó ninguno**. S3 solo `agent-browser`.
- El resultado es el mismo que en la sesión 1: los puntos del humano son reglas
  de esos skills (F, A, B/G) o trampas que el `design-match` no comprueba (C, H).

**No es solo trigger: es discoverability.** Los skills del proyecto son
symlinks; `find` no los sigue; el SUT concluyó que estaban en la Papelera y leyó
una copia de octubre. Antes de abrir otra Petición de contenido, hay que
arreglar esto: copiar los skills (no symlink), o dejar un `ls` visible, o
bloquear lecturas fuera del workspace. Si no, la próxima sesión medirá otra vez
«¿encuentra el SUT los skills?».

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- No prueba que los skills mejorados no generalicen: el SUT no los cargó en S2/S3
  y leyó un `styles-reference` viejo.
- Es **una** sesión (tres tramos), no un ensayo controlado.

## Lo que hay que arreglar antes de la próxima sesión

1. **Cerrar la sesión anterior antes del reset** y borrar `HANDOFF.md`,
   `webroot-copia-*`, `dist`, `.vite` y los servidores viejos.
2. **Temp dir propio** para la página (`/tmp/human-<pagina>`), no `/tmp/opencode`.
3. **Skills copiados, no symlink**, y un `README` en `.opencode/skills` que diga
   «estos son los skills del pin; usa el `skill` tool».
4. **Presupuesto de imágenes aplicado por el harness**, no solo escrito en
   `TAREA.md`.
5. **Cortar la espiral de medición**: el `design-match` debería decir cuándo
   parar (p. ej. «si el delta es ≤8 px y no es bloqueante, no sigas»), o el
   humano lo dice antes. Esta sesión necesitó un «deja de medir tanto».

## Peticiones candidatas (para el siguiente ciclo)

1. **Icono de enlace externo (E)** — el SVG exacto en
   `desy-implement-component` o un anexo de iconos. Es la clase nueva más clara
   y el humano la señala como hueco.
2. **Peso tipográfico (C)** — nota en `desy-styles-reference`:
   `strong` = semibold; el gold de tipografía usa bold para el encabezado
   simulado; `font-bold` cuando toque.
3. **Contradicción del header (A)** — aclarar en `desy-implement-component` que
   «no toques header» es el markup, pero los `items` se tunean como el gold.
4. **Checklist de `design-match` (B/G/H)** — añadir encabezado de sidebar,
   `summary`/`details` y distancia borde→texto a la tabla de medidas.
5. **Bloque de código de documentación (D)** — documentar el patrón (fuente del
   cuerpo + fichas mono + una propiedad por línea) o dar un criterio para
   `custom.css`.
6. **Trigger de `implement-*` / `styles-reference`** — no es una Petición de
   contenido; es el issue 43/47. Esta sesión es la evidencia más fuerte: ni un
   handoff que los nombra hace que se carguen.
