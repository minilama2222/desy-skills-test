# 16: Cierre de H3 — jueces ayudantes y mesa de reports

**What to build:** Comprobar que H3 sirvió para algo: los jueces ayudantes de
texto y de visión están construidos, revisados y usados sobre reports reales, y
la mesa de reports convierte sus notas en propuestas verificadas. Registrar con
honestidad lo que H3 entrega y lo que queda fuera antes de integrarlo en
`master`.

**Blocked by:** 08, 09

**Status:** done

- [x] Los jueces ayudantes de texto y de visión están implementados, revisados y en verde (tickets 08 y 09); `npm run juez` y `npm run juez-visual` son report-only y no tocan el Scorecard, `suite` ni `precommit`
- [x] Hay reports reales de los dos jueces (20/12/2026) y una sesión de prueba de `mesa-de-reports` con acta en `.scratch/mesa-de-reports/sesiones/revision-jueces-h3.md`; las pistas se contrastaron con evidencia primaria y las contradichas o no verificables se cerraron como `ruido`/`limitacion`
- [x] `mesa-de-reports` está implementada y revisada (tickets 01 y 02 de su feature) y enlaza con `refinar-skill` sin duplicar el bucle; el acta enlaza un ticket/spec derivado (`23-footer-enlaces-del-gold.md`, `needs-triage`)
- [x] El gate no cambia: jueces y mesa no entran en `suite` ni en `precommit`; no se tocaron `vendor/`, `desy-skills`, Checks, rúbricas ni `casos/`
- [x] Lo que H3 no cierra queda escrito: `juez-visual` solo cubre Caso-página y una anchura (mobile/desktop queda fuera); `fallo real → Caso` no está construido; el nightly sigue en `.scratch/desy-skills-test-harness/issues/14-nightly-opcional.md` (`ready-for-agent`); el ticket 23 de enlaces del pie queda en `needs-triage`; el gate sigue como en H2
- [x] La spec de H3 y este cierre recogen el resultado; `npm run precommit` en verde

## Notas

- H3 se abrió el 19/12/2026 con los tickets 08 y 09. El 20/12/2026 se añadió
  `mesa-de-reports` y se probó con los reports reales del 20/12/2026.
- El tier rápido (`replay-grader` y `checklist-casos`) ya estaba construido en
  el bucle de refinamiento (ticket 08 de `bucle-de-refinamiento`) y sigue
  disponible; no es parte nueva de este cierre.
- El cierre no reabre el gate ni convierte a los jueces en graders: son opinión.

## Comments

### 20/12/2026 — Cerrado

H3 se cierra con los dos jueces ayudantes y la mesa de reports:

- **Juez de texto** (`ticket 08`): `npm run juez` lee la Ejecución, el Artefacto,
  todos los Checks, la petición, la rúbrica, las secciones ancladas, los
  `SKILL.md` citados y el Gold-HTML; escribe una nota de opinión en
  `reports/juez/<skill>/<caso>.md`. Persiste `seccionesCitadas` y
  `skillsCitados` en las Ejecuciones nuevas y admite `--skills-local` verificado
  por `arbolHash`.
- **Juez de visión** (`ticket 09`): `npm run juez-visual` captura la página
  generada de un Caso-página a la anchura del Gold, la compara con el
  Gold-imagen y escribe `reports/juez/<skill>/<caso>-visual.md` con la captura
  junto a la nota.
- **Mesa de reports** (`tickets 01 y 02` de `mesa-de-reports`):
  `.opencode/skills/mesa-de-reports/` y la sesión de prueba
  `.scratch/mesa-de-reports/sesiones/revision-jueces-h3.md`. La prueba real
  cerró como `ruido` dos pistas falsas del juez (`gap-lg` y `mt-base mb-base`),
  como `limitacion` que el juez no citara el fallo real (`mr-2` en la línea 67,
  detectado por los Checks) y como `caso`/`rubrica` la falta de los cuatro
  enlaces del pie del Gold, que queda en el ticket 23 `needs-triage`. No se creó
  ninguna Petición y no se tocó `casos/`, Checks, rúbricas, `vendor/`,
  `desy-skills`, `reports/suite` ni `reports/ejecuciones`.
- **Gate:** `npm run precommit` en verde (77 ficheros de test, 1277 tests); los
  jueces y la mesa no entran en `suite` ni en `precommit`, y el gate sigue como
  en H2. El trabajo se integra en `master` desde `evolucion-harness-h3`.
