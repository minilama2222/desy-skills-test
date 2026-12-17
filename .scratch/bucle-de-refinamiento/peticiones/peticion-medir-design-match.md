# El testigo de `design-match` es la salida de un script, no la tabla que escribe el agente

**Ficheros destino:** `skills/desy-design-match/SKILL.md` y
`skills/desy-design-match/assets/medir.html` (nuevo; ruta dentro de
`desy-skills`).

**Origen:** sesión humana 4
([`medidas/57`](../medidas/57-sesion-humana-4/transcript.md)). La primera
entrega se cerró con «0 bloqueantes» y una tabla de 18 filas con Δ=0, incluida
la fila «mobile paginación/footer | idénticos | 0». La medición real da **92 px
de menos** en el bloque de paginación móvil (40 antes del label y 52 antes del
footer) y un estado deshabilitado que no se reprodujo. El razonamiento del SUT
dice «“Anterior” gray ✓» con el botón en primario.

**Estado:** aplicada — PR #56 mergeado en `061a41a`; `bump-pin` a `061a41a`.

**PR:** https://github.com/minilama2222/desy-skills/pull/56

---

## 1. El cambio, en una frase

Que `desy-design-match` entregue un medidor ejecutable
(`assets/medir.html`, HTML+JS que corre con `chromium-browser`) y que la tabla
de discrepancias sea **su salida**: una fila que no venga del script no cuenta.

## 2. Por qué (evidencia)

El skill ya dice «no asumas “se ve igual”, mide» y tiene 463 líneas de
procedimiento. No basta: el agente **dijo** que había medido. Lo que falló no
es el consejo, es el testigo.

```
check:      la tabla de discrepancias no tiene bloqueantes (≥ 4 px)
evidencia:  plan .desy/inicio-con-tabla.plan.md, fila 18: «mobile paginación/footer | idénticos | 0»
real:       bandas móviles: label −40 px, botones −40 px, «10 - 20 de 64» −40 px, footer −92 px
            (escritorio: 37/37 bandas con Δ=0)
```

Y el estado:

```
check:      el control deshabilitado del gold se reproduce
evidencia:  fila de «Anterior»: 204 px de primario y 2 del gris deshabilitado
esperado:   108 px de primario y 58 del gris (gold y entrega final)
```

La causa es doble y las dos se arreglan con lo mismo:

- La lista de bloques que el skill manda medir (h1, lead, inputs, acciones,
  filas de tabla) **no incluye** el bloque de paginación/toolbar.
- El estado de un control no es una posición: es un color. Una tabla de bandas
  no lo ve; una tabla de colores por banda, sí.

Enumerar «comprueba disabled, activo, hover…» por componente no escala (57
componentes × 653 ejemplos) y se puede fingir igual. Un medidor sobre la imagen
completa mide lo que haya, sin lista de casos.

## 3. La sección que lo causa

> **La condición de parada no es «me parece suficiente»** —ésa es justo la
> trampa de abajo— sino que la tabla de discrepancias **no tenga bloqueantes**
> (≥ 4 px).

> **No asumas "se ve igual". Mide.**
>
> Presenta al usuario una tabla como esta:
>
> | # | Elemento | Referencia | Implementación | Δ | Categoría |
> |---|---|---|---|---|---|
> | 1 | rejilla madre (columnas/gap) | … | … | … | 🔴 bloqueante |

El criterio es correcto; el testigo es lo que falta: la tabla la rellena el
agente y nadie comprueba que los números existan.

## 4. Restricciones

- **Tiene que correr donde corre el agente.** En el montaje de las sesiones
  humanas `node`, `python` y `python3` están denegados; `chromium-browser` no.
  Por eso el medidor es un HTML+JS autocontenido y se ejecuta con
  `chromium-browser --headless --dump-dom`, no un `.py`.
- **Sin dependencias**: ni CDN, ni npm, ni canvas externo. Un `<canvas>` y
  `getImageData`, como el propio SUT ya hizo a mano.
- **No sustituye a `desy-validate-accessibility`**: mide píxeles y overflow,
  no semántica. Un componente equivocado con los mismos píxeles se le escapa; se
  dice en el skill.
- **No copiar el script al proyecto**: se copia a `.tmp/` para ejecutarlo y se
  tira; el asset vive en el skill.
- **No engordar el skill**: el paso son ~8 líneas y la tabla de salida; el
  detalle del script vive en el asset.

## 5. Cómo se valida

- [ ] En `desy-skills-test`, sobre la rama del cambio:
      `npm run run -- --skill design-match --case afinado-paso-1 --skills-local /root/work/desy-skills-medir/skills`
- [ ] **PASA sostenido**: dos corridas consecutivas PASA, entregas contadas por
      separado.
- [ ] **Prueba del medidor** (aparte del Caso): sobre las capturas y el `dist`
      de la sesión 4, el modo imágenes tiene que imprimir las bandas con Δ=0
      hasta la tabla y Δ=−40/−92 después, y el modo página tiene que imprimir
      `scrollWidth > clientWidth` en la primera entrega y `=` en la final.
      Si el script no reproduce esos números, no está listo.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-design-match`
- `desy-validate-accessibility` (para el overflow y el scroll de tablas)
- `desy-styles-reference` (para leer un color como token)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertir el paso en «ejecuta el script y luego mira a ojo»: la tabla es la
  salida del script o no vale.
- No prometer que caza todos los defectos visuales: caza posición y color.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `improve/medir-design-match` (PR #56, mergeado en `061a41a`; pin
`061a41a`). Cambios: `assets/medir.html` (modo imágenes: bandas, `dy`, colores
por banda; modo página: `scrollWidth` vs `clientWidth` y cajas) y la regla de que
la tabla de discrepancias es su salida.

Validado con `--skills-local /root/work/desy-skills-medir`, `--n 2`:
`design-match/afinado-paso-1`, **2/2 EXCELENTE**. Prueba del medidor con las
capturas de la sesión 4: reproduce `dy 0` hasta la tabla, `-40`/`-92` después y
`#78b0c8 22 -> 0` en la primera entrega (`22 -> 22` en la final).
