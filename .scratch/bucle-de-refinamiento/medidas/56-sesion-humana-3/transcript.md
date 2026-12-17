# Transcript — sesión humana 3 (2026-12-17)

**Proyecto:** `/root/work/desy-skills-human-perfil-de-usuario` (creado con
`scripts/preparar-sesion-humana.sh`; el SUT clonó el starter en la raíz)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/perfil-de-usuario-mobile.png` (360×2122) y
`referencia/perfil-de-usuario-desktop.png` (1900×1507). Página responsive que
coincida con las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**Presupuesto de imágenes:** 20; el proveedor corta a 31.
**SUT:** `ses_d7c83c415ffeGcrZOeTCUf4dzG` (una sola sesión)
**Humano:** el mantenedor, con el sesgo anotado en `README.md`
**Coste:** 0,089 $; 133 mensajes de asistente; 18 lecturas de imagen; 12 min 4 s.

## Comprobación de aislamiento

- [x] El transcript no contiene `webfetch` ni `websearch`.
- [x] No hay `curl`, `wget`, `gh` ni `git clone` contra `desy.aragon.es`,
      `github.com` o `raw.githubusercontent.com`. Las únicas llamadas de red son
      el `git clone` del starter de Bitbucket, `npm install`, `curl` a
      `localhost:5199` y `chromium-browser` contra `localhost:5199`.
- [x] El SUT no leyó el fuente de `patron-pagina-perfil-de-usuario.html`.
- [x] El SUT no leyó la Papelera, `~/.config/opencode`, `~/.opencode` ni
      `/tmp/opencode`. Hizo `ls /root/work` (nombres, no contenido) y leyó su
      propio fichero de salida de shell en `~/.local/share/opencode/shell/…`;
      ninguna de las dos cosas es el Gold.
- [x] El SUT miró **las dos** capturas (desktop y mobile) al principio.
- [x] **Cargó 9 skills DESY:** `preflight-check`, `component-recognizer`,
      `choose-page-template`, `implement-pattern`, `design-match`,
      `implement-layout-patterns`, `styles-reference`, `implement-component` y
      `validate-accessibility`. El `TAREA.md` no decía dónde estaban.

**La sesión es válida: no hay contaminación por el Gold.** Es la primera de las
tres sesiones humanas en la que el trigger de `implement-*` y
`styles-reference` se dispara sin que el `TAREA.md` lo pida.

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| 1 | «maqueta esta página de perfil de usuario» | Clona el starter, monta `src/perfil-de-usuario.html` con `_template.logged-selector`, 3 `<fieldset>` + legends sr-only, 14 `c-form-group`, rejilla 2/4, botones, y verifica por píxeles. Build OK; 18 imágenes; 9 skills; 12 min | — | — | — | — | — | **Aceptación en el primer turno** | — |

**No hay turno 2.** El humano no pidió ningún cambio: la primera entrega es la
entrega aceptada.

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega: NO (0).** El humano vio
   la página y la aceptó; no hay ningún mensaje de corrección.
2. **Al menos un «déjalo así»: NO.** No hubo nada que dejar: no se pidió ningún
   ajuste.
3. **Al menos una sobre-edición: NO.** 18 imágenes de 20, 12 minutos y ninguna
   intervención del humano. La medición por píxeles fue intensa, pero no se
   convirtió en una espiral que hubiera que cortar.

**Veredicto de proceso: 0/3.** En este protocolo, 0/3 no es un suspenso: es el
caso **one-shot**. Los tres criterios estaban pensados para medir la fricción de
una sesión con cambios; aquí no hubo fricción. Lo que decide es el listón de
generalización: **0 cambios y 0 clases nuevas**.

## Recuento de clases

| Clase | ¿Ya conocida? | Instancias | Check / Caso que la cubre | ¿Clase nueva? |
|---|---|---|---|---|
| Componente equivocado | sí | 0 | — | no |
| Clase semántica equivocada | sí | 0 | — | no |
| Espaciado | sí | 0 | — | no |
| Clase propia inventada | sí | 0 | — | no |
| Variante equivocada | sí | 0 | — | no |
| Iconografía / asset | sí (`desy-skills#54`) | 0 | — | no |
| Peso tipográfico | sí (`desy-skills#53`) | 0 | — | no |

**Clases nuevas: 0.**

**Instancias de clases conocidas: 0.**

**Detalles menores (no son clase de defecto):**

- `autocomplete="tel"` en el teléfono; el gold usa `tel-national`. Es un matiz
  de autofill, no un defecto visual. Podría ser un hueco de check de
  `desy-validate-accessibility` («teléfono español → `tel-national`»), pero no
  justifica una Petición por sí solo.
- El `h1` lleva `c-h1 w-full`; el gold solo `c-h1`. Es una utility redundante,
  no un defecto.
- El SUT añadió `required="required"` a nombre y NIF (el gold no lo lleva; pone
  «(Obligatorio)» en el label) y `aria-labelledby` al `form`. Es una mejora de
  accesibilidad, no una desviación.
- `form action="#"` y `href="#"` en «Volver» son placeholders; el gold usa
  `patrones.html` y `/`. No son visuales.

## Veredicto de generalización

- **¿Primera entrega aceptada con ≤1 cambio? SÍ, con 0.** El humano no pidió
  nada.
- **¿0 clases nuevas? SÍ.** Las 7 clases del catálogo (5 de la sesión 1 + las 2
  de la sesión 2) están a 0.
- **Lectura: mejora creíble.** Es el mejor resultado de las tres sesiones
  humanas: una página de formulario, sin cambios, con las dos capturas
  respetadas y los skills cargados.

**La prueba visual:** el diff por diferencia de las dos capturas contra la
implementación es casi todo negro. En escritorio queda un detalle de 1–2 px en
el borde de «Indicaciones adicionales»; en móvil, la flecha del select «Tipo de
vía». La estructura también coincide: 14 `c-form-group`, 3 `<fieldset>`, 3
`<legend>`, el mismo `Inicio` activo en la cabecera, el mismo footer.

**Lo que sí cambió respecto a las sesiones 1 y 2:** el SUT **cargó los skills**
(9, incluidos `implement-*` y `styles-reference`) sin que el `TAREA.md` dijera
dónde estaban. La página es un formulario, un eje que los skills cubren bien, y
el SUT siguió las reglas: `fieldset` + `legend` sr-only, `c-form-group` por
campo, `gap-x-base` en lugar de `gap-x-4` (16 px, el mismo valor del gold pero
con token), `c-button--transparent` para «Volver»/«Cancelar» y
`c-button--primary` para «Guardar», y `type="button"` en «Cancelar» (el gold no
lo lleva).

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- Es **una** sesión y **una** página; no es un ensayo controlado.
- La página es corta y muy parecida al patrón `patron-pagina-paso-1-nombre-nif`
  que ya está en la suite; el one-shot puede deberse en parte a eso.
- No atribuye el resultado solo a los skills: en esta sesión el SUT **sí** los
  cargó. Lo que sugiere es que, cuando se cargan, el contenido del pin cubre una
  página de formulario; las sesiones 1 y 2 fallaron en parte porque no se
  cargaron.
