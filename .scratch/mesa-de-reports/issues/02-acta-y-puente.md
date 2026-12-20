# 02: Acta de sesión y puente con Petición y tickets

**What to build:** El formato de acta de una sesión de `mesa-de-reports` y el
puente explícito con los flujos existentes: Petición del bucle de refinamiento
para cambios de skill, ticket/spec para harness, Checks o Casos, y ADR para
política o gate.

**Blocked by:** 01

**Status:** done

- [x] Existe la plantilla `.scratch/mesa-de-reports/sesiones/_plantilla.md` con estado, ámbito, fuentes y procedencia, pistas verificadas, decisiones, evidencia y dudas abiertas
- [x] Una sesión de prueba con los reports reales del 20/12/2026 produce un acta en `.scratch/mesa-de-reports/sesiones/` que cita la evidencia y no copia reports enteros ni secretos
- [x] El acta enlaza la Petición creada en `.scratch/bucle-de-refinamiento/peticiones/` o el ticket/spec correspondiente, y deja `ruido`/`limitacion` sin convertir en cambio
- [x] README y GLOSARIO mencionan `mesa-de-reports` y su relación con el bucle de refinamiento
- [x] La prueba de flujo no toca `reports/suite`, `reports/ejecuciones`, `vendor/` ni `desy-skills`
- [x] `npm run precommit` en verde

## Notas

- Spec: [`.scratch/mesa-de-reports/spec.md`](../spec.md), «Acta de sesión» y
  «Relación con el bucle existente».
- El acta es un puntero y una decisión, no una copia del report.

## Comments

### 20/12/2026 — Implementado

Se añadió la plantilla
`.scratch/mesa-de-reports/sesiones/_plantilla.md` (estado, ámbito e historial,
fuentes y procedencia, pistas verificadas, decisiones por clasificación,
evidencia citada y dudas abiertas) y la sesión de prueba
`.scratch/mesa-de-reports/sesiones/revision-jueces-h3.md` con los reports reales
del 20/12/2026. El acta cita la evidencia sin copiar reports enteros ni secretos,
deja `ruido`/`limitacion` sin cambio y enlaza el borrador de ticket
[`23-footer-enlaces-del-gold.md`](../../desy-skills-test-harness/issues/23-footer-enlaces-del-gold.md)
en `needs-triage`. README y GLOSARIO mencionan `mesa-de-reports` y su relación
con el bucle de refinamiento; el protocolo y el skill recogen el puente con
Petición, ticket/spec y ADR. La prueba no tocó `reports/suite`,
`reports/ejecuciones`, `vendor/` ni `desy-skills`. `npm run precommit` en verde.

Correcciones de la revisión de código: se añadió `run` (`npm run run`) a las
prohibiciones de la mesa en `SKILL.md`, `PROTOCOLO.md` y `GLOSSARY.md`; se
corrigió la cita de `rubric.md` en el acta y en el ticket 23 (guards del
Framework, `encadenado-canonico`, `footer-feder` y `footer-sin-plurifondo`;
«Fuera de alcance» excluye la comparación pixel a pixel y añadir el scorecard
del ticket 12); se matizó la procedencia de las pistas 1 y 2 (contradicción
contra el árbol actual y la rúbrica/Caso, no contra el árbol medido, no
disponible); y `_plantilla.md` remite a `PROTOCOLO.md` en lugar de duplicar la
tabla de destinos.
