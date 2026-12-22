# Ciclo: handoff-tramite-seguimiento

**Estado:** abierto
**Fase:** 2
**Base:** 8889ffcfd059c5f8e3e7400824de0e35a1ecae1abb6ffa66199a470e20142407
**Skills en foco:** choose-page-template, implement-component, scaffold-project, implement-layout-patterns, styles-reference
**Casos:** sin Caso nuevo; regresión en `choose-page-template/portal-vivienda-cabecera`, `choose-page-template/404-portal-publico`, `implement-component/boton-primario`, `scaffold-project/no-scaffoldea-sin-permiso`, `implement-layout-patterns/fieldset-grid-acciones`, `styles-reference/token-espaciado`

## Agenda

Handoff de OpenClaw del 2026-12-21 «maquetar
`tramite-detalle-redis-seguimiento`»; verificado contra el pin `59c47c4` y
`desy-html` 17.0.2. No viene de un Caso del harness: el handoff se usó como
testimonio y la mesa de reports levantó el acta
[`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md).

Gate humano del 2026-12-22: aprobadas todas las Peticiones (D3+D4 agrupadas en
una Petición y D7 desdoblada en dos: inventario de bloques y patrón de
subcabecera). Quedan en estado `propuesta`; la fase 3 vive en el repo
`desy-skills`.

El arreglo de raíz de D6 en el starter (`desy-html-starter`) es un ticket
upstream aparte, aprobado y aparcado en `ready-for-agent`:
[`01-build-verde-falso-nunjucks.md`](../../desy-html-starter/issues/01-build-verde-falso-nunjucks.md).

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| handoff D1 (sin Caso) | El starter stock compila `src/*.html` y no `src/templates/pages/*.njk`; los skills no distinguen la ruta del starter de la de proyectos derivados ni exigen comprobar `dist/<pagina>.html`. | Aclarar la ruta en los tres skills, exigir la comprobación de `dist/<pagina>.html` y avisar de rutas relativas al cambiar de carpeta. | `peticion-ruta-paginas-starter-stock.md` |
| handoff D2 (sin Caso) | `_template.logged.njk` también trae cabecera demo («Gestor de expedientes», «Ana Pérez»). | Avisar en `desy-choose-page-template` y documentar el override de `headerBlock` con `componentHeader` + `caller`/offcanvas. | `peticion-logged-cabecera-demo.md` |
| handoff D3+D4 (sin Caso) | `accordion-history` no tiene ficha (params, ejemplo, bugs, geometría) y `desy-styles-reference` no aclara que las utilidades crudas del macro no son deuda del maquetador. | Ficha de `accordion-history` en `desy-implement-component` y aclaración de alcance en `desy-styles-reference`. | `peticion-accordion-history-ficha-y-geometria.md` |
| handoff D5 (sin Caso) | `meta.html` y la `description` por defecto del footer se suman; el +8 px es medición del handoff no verificada. | Documentar la interacción y el uso de `description.html` con dos `div`/`p`. | `peticion-footer-meta-y-description.md` |
| handoff D6 (sin Caso) | Un error de render Nunjucks imprime `Error processing file …` pero el build termina en verde con exit 0. | Aviso en `desy-scaffold-project` e `desy-implement-component`: comprobar `dist/<pagina>.html` y buscar `Error processing file`. | `peticion-build-verde-falso.md` |
| handoff D7 (sin Caso) | La guía de bloques de plantillas es una lista plana e incompleta (falta `headerContentBlock`, sub-bloques, defaults y contenido demo). | Inventario/matriz de bloques de las 14 plantillas en `desy-choose-page-template`. | `peticion-bloques-plantillas.md` |
| handoff D7 (sin Caso) | `subheaderBlock` está listado pero sin patrón de composición ni regla del `h1` `lg:sr-only`. | Patrón «subcabecera de detalle» en `desy-implement-layout-patterns`. | `peticion-subcabecera-detalle.md` |
| handoff D8 (sin Caso) | 12 macros importados en la página; 0 menciones de 8 de ellos en `desy-implement-component`; descubrimiento costoso en `node_modules`. | Procedimiento `ls` + lectura de yaml/ejemplos, regla kebab-case → `component<PascalCase>` y lista corta de 8 componentes con trampa; sin fichas, índice de 57 ni assets nuevos. | `peticion-descubrimiento-componentes.md` |
| handoff D9 (sin Caso) | La tabla no distingue `logged`, `logged-selector` y `logged-out` (caso «Más» desplegable y página pública sin auth). | Criterios para las tres plantillas y regla «manda el gold». | `peticion-elegir-plantilla-logged.md` |
| handoff D10 (sin Caso) | No está claro qué pinta `branding` en las plantillas (head, logos, footer, variables CSS) ni qué no pinta. | Explicar alcance de `branding` en `desy-choose-page-template` y `desy-scaffold-project`, incluido el caso sin carpeta `branding/` e `init:branding`. | `peticion-branding-logged.md` |

## Destinos en `desy-skills`

| Fichero | Peticiones |
|---|---|
| `skills/desy-choose-page-template/SKILL.md` | D1, D2, D5, D7 (bloques), D9, D10 |
| `skills/desy-implement-component/SKILL.md` | D1, D3+D4, D6, D8 |
| `skills/desy-scaffold-project/SKILL.md` | D1, D6, D10 |
| `skills/desy-implement-layout-patterns/SKILL.md` | D7 (subcabecera) |
| `skills/desy-styles-reference/SKILL.md` | D4 (agrupada con D3) |

No se tocan `vendor/desy-skills/`, Casos, Checks, rúbricas ni el gate. No se
lanza `npm run suite` ni `npm run bump-pin` sin gate humano.

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
