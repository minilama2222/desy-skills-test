# Footer: `meta.html` y la `description` por defecto se suman; documentar la interacción

**Fichero destino:** `skills/desy-choose-page-template/SKILL.md` (ruta dentro de `desy-skills`).

**Origen:** handoff de OpenClaw del 2026-12-21 «maquetar `tramite-detalle-redis-seguimiento`»; comprobado contra el pin `59c47c4` y `desy-html` 17.0.2. No viene de un Caso del harness.

**Acta de la mesa:** [`tramite-seguimiento-openclaw.md`](../../mesa-de-reports/sesiones/tramite-seguimiento-openclaw.md)

**Estado:** aplicada — PR #67 mergeado en `00f19da` (Pin `6e5fddd`); medida 2/2 y suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-choose-page-template` documente cómo se combinan `meta.html` y
`description` en `componentFooter`: si no se pasa `description`, la plantilla
pinta la licencia y la dirección por defecto además del `meta.html`; para
reproducir un pie con la estructura del gold hay que pasar
`description.html` con los dos `div`/`p`.

## 2. Por qué (evidencia)

En `node_modules/desy-html/src/templates/components/footer/_template.footer.njk`:

- `62-66` pinta `params.meta.html` dentro de `<div class="mb-sm"><p>…</p></div>`;
- `68-72` pinta `params.description` si existe;
- `73-92` es la rama `else`: si no hay `description`, pinta la licencia y la
  dirección/organización por defecto (de `branding` o del fallback de
  `desy-html`).

`params.footer.yaml:37-43` lo documenta: «If not defined, it defaults to
license and organization contact information from branding configuration». Por
tanto, poner la licencia y la dirección en `meta.html` hace que aparezcan dos
veces: una dentro del `<p>` de `meta.html` y otra desde la descripción por
defecto. La página final lo evita con `description.html` y dos `<div><p>`
(`src/tramite-detalle-redis-seguimiento.html:493-495`), y el `dist` renderiza
una sola vez licencia y dirección (`dist/tramite-detalle-redis-seguimiento.html:1015`).

```
check:      interacción meta.html / description del footer
evidencia:  _template.footer.njk:62-92 pinta meta.html y, sin description, el default
            params.footer.yaml:40: «If not defined, it defaults to license and organization contact information»
esperado:   documentar que se suman y que la solución es description.html con dos div/p
```

El handoff también midió un aumento de 8 px de alto al dejar el `<p>` extra de
`meta.html`; esa medición **no se ha podido verificar de forma independiente**
(no hay captura previa al arreglo). La duplicación del contenido sí queda
confirmada por la plantilla.

## 3. La sección que lo causa

En `desy-choose-page-template` → «Bloques disponibles en las plantillas»:

> | `footerBlock` | Pie (normalmente NO se override) |

y en «Anti-patrones (errores frecuentes)»:

> - ❌ **Overridear `headerBlock` o `footerBlock` para cambiar un dato que ya es parámetro del macro.** Si el componente del chrome ya recibe el dato por parámetro (`componentHeader`, `componentFooter`), pásalo por parámetro.

No hay ninguna mención a `meta.html`, `description.html` ni al default de
`componentFooter`.

### Texto propuesto

Añadir en `desy-choose-page-template` una nota, por ejemplo en «Bloques
disponibles en las plantillas» o en una subsección «Personalizar el footer de
`componentFooter`»:

> `componentFooter` pinta `meta.html` dentro de un `<p>` de la sección meta y,
> además, si no se pasa `description`, pinta la licencia y la dirección por
> defecto (de `branding` o de los valores de `desy-html`). Si pones la licencia
> o la dirección en `meta.html`, se duplican. Para reproducir un pie con la
> estructura del gold, pasa `description.html` con los dos bloques
> `<div><p>…</p></div>` (licencia y dirección/organización) y deja `meta.items`
> para los enlaces de navegación; no uses `meta.html` para la licencia o la
> dirección.

## 4. Restricciones

- No afirmar que el +8 px está verificado en el skill: es una medición del handoff; la Petición solo documenta la duplicación y la solución de estructura.
- No cambiar el macro `componentFooter` ni la plantilla del footer.
- No tocar `branding` ni el starter.
- No incluir referencias a handoffs, fechas, proyectos externos ni nombres de una sesión en el skill.
- No tocar Casos, Checks, rúbricas ni `vendor/desy-skills/`.

## 5. Cómo se valida

- [ ] **Desk check:** `desy-choose-page-template` explica la interacción `meta.html`/`description` y la solución con `description.html` y dos `div`/`p`.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill choose-page-template --case portal-vivienda-cabecera --skills-local <ruta de desy-skills>`
      dan PASA; el cambio es de prosa.
- [ ] **Lo que este Caso no mide:** la duplicación del footer; no hay Caso nuevo aprobado.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-choose-page-template`
- `desy-implement-component`

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No modificar `desy-html` ni el footer por defecto.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en `desy-skills` en el PR #67 (`00f19da`): `desy-choose-page-template` documenta en «Personalizar el footer de `componentFooter`» que `meta.html` y la `description` por defecto se suman y que la solución es `description.html` con dos `div`/`p` y `meta.items` para navegación.

Medido con `--skills-local /root/work/desy-skills` (`arbolHash` `46665c2f14e011f077937b00a6de8085f117fc1eb748b15811a5179656e465c2`): `choose-page-template/portal-vivienda-cabecera` (ejecuciones 4 y 5) y `404-portal-publico` (2 y 3), **EXCELENTE** consecutivas. Suite de regresión: 20/20 PASA (61/61 entregas); diff `8889ffcf` → `46665c2f`: 0 Skills con cambio de veredicto. Pin `6e5fddd`.
