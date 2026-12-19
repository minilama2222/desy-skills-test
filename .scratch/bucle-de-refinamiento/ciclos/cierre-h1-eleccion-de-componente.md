# Ciclo: cierre-h1-eleccion-de-componente

**Estado:** cerrado
**Fase:** 5
**Base:** 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385
**Skills en foco:** implement-component
**Casos:** eleccion-de-componente

> Cierre de H1 (`evolucion-harness`, ticket 07). Registra la primera decisión
> tomada con `npm run tasa` sobre una versión real medida con el modelo
> `deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214` y el pin `7d89a83`. La corrida
> fue acotada al Caso: cuatro suites de `--n 3`, 12 entregas y 12 intentos.

## Agenda

Sin cambio de skill ni de check: la versión está refinada para el Caso medido. El
fallo aislado de 1 de 12 entregas se anota sin convertirlo en cambio.

| Caso | Qué falló | Cambio | Petición |
|---|---|---|---|
| `implement-component/eleccion-de-componente` | 1 de 12 entregas: falló los guards `subtitulo-no-es-miga`, `footer-sin-plurifondo`, `sin-clase-propia`. Las cuatro corridas dieron PASA y la versión alcanza el listón de refinado. | Sin cambio de skill ni de check en este cierre | — |

## Corridas

| Fecha | Versión | Caso | Entregas | Veredicto |
|---|---|---|---|---|
| 2026-12-19 (suite 1) | `43d7db…` · pin `7d89a83` · 1214 | eleccion-de-componente | 3 (2/3 correctas) | PASA |
| 2026-12-19 (suite 2) | `43d7db…` · pin `7d89a83` · 1214 | eleccion-de-componente | 3 (3/3 correctas) | PASA |
| 2026-12-19 (suite 3) | `43d7db…` · pin `7d89a83` · 1214 | eleccion-de-componente | 3 (3/3 correctas) | PASA |
| 2026-12-19 (suite 4) | `43d7db…` · pin `7d89a83` · 1214 | eleccion-de-componente | 3 (3/3 correctas) | PASA |

Acumulado: 11 correctas de 12 entregas, 12 intentos, tasa de entrega 100,0%. El
fichero de versión `reports/versiones/43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385.json`
guarda el `modelo` y las cuentas (`correctas`, `entregas`, `intentos`) de cada
corrida.

## Decisión

> La versión `43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
> con modelo 1214 está refinada para el Caso
> `implement-component/eleccion-de-componente`: 11/12 (91,7%), Wilson 95%
> 64,6–98,5%, 0 entregas que faltan; no procede cambio de skill ni de check.

`npm run tasa -- --version 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
lee esa versión y presenta, para el Caso, 11/12 (91,7%), Wilson 95%
64,6–98,5%, 12 intentos, tasa de entrega 100,0%, nivel `refinado` y 0 entregas
que faltan.

La decisión es sobre el Caso medido en esa versión: la corrida fue acotada a
`implement-component/eleccion-de-componente`, así que no afirma nada sobre los
demás Casos de `implement-component` ni sobre el resto de skills. El fallo
aislado de la primera suite (una entrega de tres) no mueve el veredicto PASA ni
la decisión: queda anotado para observar si reaparece, sin petición ni cambio de
check.

## Cierre

Ciclo cerrado en fase 5 con la decisión registrada y el ADR-0024 firmado por el
mantenedor. La infraestructura de H1 quedó usada: cuentas guardadas por corrida,
`npm run tasa` con tasa e intervalo, y una decisión real de «esta versión está
refinada» leída de la tasa.
