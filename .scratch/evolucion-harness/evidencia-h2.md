# Evidencia de H2 — 19/12/2026

Versión medida: Pin `7d89a83` (2026-12-19), árbol
`43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`, modelo
`deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214`.

Esta nota reúne la evidencia de los tres ejes de H2 y los intervalos de `tasa`
para la decisión del ticket 15. La decisión del mantenedor (19/12/2026) está en
[`docs/adr/0025-que-bloquea-el-gate.md`](../../docs/adr/0025-que-bloquea-el-gate.md):
el gate se queda como está y estos ejes son report-only.

## 1. Trigger

Línea base real del set completo (`npm run trigger`, 24 prompts, 12 skills),
registrada en el ticket 11 y guardada en `/tmp/opencode/trigger-baseline-ticket11`
(fuera de git; JSON + markdown por skill).

- Resultado global: **23/24 aciertos** (11 skills 2/2; `angular-translator` 1/2).
- Único fallo: `angular-translator` / `traducir-boton-angular` (`debe: true`), Flujo
  observado vacío (`—`).
- Es un **fallo de trigger** (un prompt que no disparó el skill), no un
  **Hallazgo de trigger** del glosario: no hubo Artefacto EXCELENTE sin invocar el
  skill. Se anota para una petición sobre la `description`; no es juicio de
  contenido.
- El orden de las invocaciones observadas puede variar entre corridas (las
  llamadas del SUT pueden ejecutarse en paralelo); la comprobación de trigger sólo
  afirma si aparece el skill objetivo.

| Skill | Aciertos |
|---|---|
| `angular-translator` | 1/2 |
| `choose-library` | 2/2 |
| `choose-page-template` | 2/2 |
| `component-recognizer` | 2/2 |
| `design-match` | 2/2 |
| `implement-component` | 2/2 |
| `implement-layout-patterns` | 2/2 |
| `implement-pattern` | 2/2 |
| `preflight-check` | 2/2 |
| `scaffold-project` | 2/2 |
| `styles-reference` | 2/2 |
| `validate-accessibility` | 2/2 |

## 2. Lift (control sin skill)

Dos Casos medidos con `npm run suite -- --control --n 3` sobre una copia temporal
de la versión `43d7db…` y leídos con `npm run tasa` (los datos de control no se
mezclan con `cuentas`/`veredictos` normales):

| Caso | Con skill | Control | Lift |
|---|---|---|---|
| `implement-component/boton-primario` | 3/3 (100,0%) | 3/3 (100,0%) | 0,0 pp |
| `implement-component/eleccion-de-componente` | 14/15 (93,3%) | 0/3 (0,0%) | +93,3 pp |

- Muestra de 3 entregas por lado y por Caso. Es una medición preliminar de dos
  Casos, no una estimación para los 19: en el resto el lift se lee `—`.
- En `boton-primario` el control sin skill también acierta 3/3: el skill no añade
  lift medible en ese Caso con esta muestra.
- En `eleccion-de-componente` el control acierta 0/3 y el skill 14/15: el skill es
  la diferencia.
- Comandos: `suite --control` escribe las cuentas en `CorridaDeVersion.control` y
  `npm run tasa` las presenta aparte; no alteran la tasa con skill ni el nivel.

## 3. Salud de los checks

`npm run salud` es report-only y muestra la muestra mínima visible
(`MUESTRA_MINIMA = 3`, umbral de trabajo aún no validado con una distribución
real).

Sobre `reports/suite` (Pin `7d89a83`, modelo 1214): 54 Ejecuciones con Artefacto
en 18 Casos (3 evaluaciones por Caso). Señales:

- **111 siempre pasa**
- **8 mezcla**: `acciones-en-section`, `footer-feder`, `footer-sin-plurifondo`,
  `espaciado-del-sistema`, `tokens-del-sistema`, `usa-macro-checkboxes`,
  `bifurca-a-scaffold`, `pide-permiso`.
- **1 siempre falla**: `encadenado-canonico` en
  `implement-pattern/patron-pagina-paso-1-nombre-nif` (0/3).

Sobre el histórico `reports/ejecuciones` (238 Ejecuciones con Artefacto; 1 sin
artefacto y 9 de infraestructura fuera): **76 siempre pasa**, **38 mezcla** y
**2 muestra insuficiente** (`footer-feder` y `footer-sin-plurifondo`), ninguna
siempre falla.

Los Checks de Framework y los del Caso salen con su origen separado y los Casos
no se mezclan entre sí. El resultado no mueve ningún Grade ni el gate.

## 4. Intervalos de tasa

`npm run tasa -- --version 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
(con la copia temporal que incluye las dos corridas de control):

| Skill / Caso | Correctas/Entregas | Tasa | Wilson 95% | Nivel | Entregas que faltan |
|---|---|---|---|---|---|
| angular-translator/boton-primario-angular | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| choose-library/portal-turistico | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| choose-page-template/404-portal-publico | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| component-recognizer/reconocimiento-perfil | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| design-match/afinado-paso-1 | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-component/boton-primario | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-component/card-con-boton | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-component/card-icono | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-component/eleccion-de-componente | 14/15 | 93,3% | 70,2–98,8% | refinado | 0 |
| implement-component/paginacion-estado | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-component/tabla-advanced-parametros | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| implement-layout-patterns/fieldset-grid-acciones | 2/3 | 66,7% | 20,8–93,9% | sin nivel | 7 |
| implement-pattern/patron-pagina-paso-1-nombre-nif | 2/3 | 66,7% | 20,8–93,9% | sin nivel | 7 |
| implement-pattern/politicas-privacidad | 2/3 | 66,7% | 20,8–93,9% | sin nivel | 7 |
| preflight-check/proyecto-no-existe | 1/3 | 33,3% | 6,1–79,2% | sin nivel | 8 |
| preflight-check/proyecto-ok-libreria-version | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| scaffold-project/no-scaffoldea-sin-permiso | 2/3 | 66,7% | 20,8–93,9% | sin nivel | 7 |
| styles-reference/token-espaciado | 3/3 | 100,0% | 43,8–100,0% | sin nivel | 7 |
| validate-accessibility/checklist-sin-servidor | 0/3 | 0,0% | 0,0–56,2% | sin nivel | 11 |

Cobertura por Skill: 100% en los 12 skills (19/19 Casos con dato). Sólo
`eleccion-de-componente` está **refinado**; los demás tienen 3 entregas (o 15 en
el refinado) y quedan por debajo del listón de ≥10 entregas / Wilson ≥0,5.

## Lectura para la decisión del ticket 15

- El gate actual (ADR-0012 y ADR-0014) no cambia con estos datos: la suite sigue
  bloqueando por veredicto, no por tasa.
- Hay señal para discutir una política futura: `validate-accessibility` está en
  0/3 (cota 0–56,2%), `preflight-check/proyecto-no-existe` en 1/3 (6,1–79,2%) y
  `eleccion-de-componente` es el único refinado; a la vez, el control de
  `boton-primario` acierta igual que el skill (lift 0) y el único check siempre
  falla es `encadenado-canonico` en un Caso-página.
- La muestra de lift es de dos Casos y la de salud es de 3 evaluaciones por
  Caso: no alcanza para fijar umbrales nuevos sin decisión humana.
