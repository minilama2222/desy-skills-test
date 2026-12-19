# 15: Decidir qué bloquea el gate (ADR)

**What to build:** Con los intervalos y los datos de H2 delante (trigger, lift y
salud de los Checks), la decisión humana de qué bloquea CI: qué se queda como
report-only y qué pasa a gate. Se escribe en un ADR nuevo que extiende
ADR-0012, ADR-0014 y ADR-0024; si la política cambia, se abre el ticket de
implementación.

**Blocked by:** 11, 13, 14

**Status:** done

- [x] Presentar la evidencia de los tres ejes (trigger, lift, salud de los Checks) y los intervalos de `tasa`
- [x] Decidir qué bloquea el gate y qué queda report-only, con el umbral escrito antes de mirar el número
- [x] Escribir el ADR con contexto, decisión, alternativas descartadas y consecuencias
- [x] Actualizar README y GLOSARIO si la política o el vocabulario cambian
- [x] Si la política cambia, abrir el ticket de implementación; si no, decir por qué el gate sigue igual
- [x] `npm run verificar-acentos` y `npm run verificar-readme` en verde

## Notas

- La decisión del grill (18/12/2026) dice que el gate no crece en H1; esta es la
  decisión que toca en H2.
- La decisión era del mantenedor; el agente presentó la evidencia y redactó el
  borrador, y el mantenedor lo firmó el 19/12/2026.

## Comments

### 19/12/2026 — Evidencia presentada, decisión firmada y ADR-0025 cerrado

- **Evidencia:** [`evidencia-h2.md`](../evidencia-h2.md) reúne los tres ejes y
  los intervalos de `tasa` sobre Pin `7d89a83`, árbol `43d7db…`, modelo 1214:
  - Trigger: **23/24** aciertos; falla
    `angular-translator/traducir-boton-angular` (fallo de trigger, no Hallazgo
    de trigger del glosario).
  - Lift: dos Casos con control `--n 3`: `boton-primario` 3/3 con skill y 3/3
    en control (lift 0); `eleccion-de-componente` 14/15 con skill y 0/3 en
    control (+93,3 pp); el resto `—`.
  - Salud: sobre `reports/suite`, 111 «siempre pasa», 8 «mezcla» y 1 «siempre
    falla» (`encadenado-canonico` en
    `implement-pattern/patron-pagina-paso-1-nombre-nif`, 0/3); en el histórico,
    76 «siempre pasa», 38 «mezcla» y 2 «muestra insuficiente».
  - Tasa: cobertura 100% (19/19); sólo `eleccion-de-componente` es refinado
    (14/15, Wilson 70,2–98,8%); los demás por debajo de 10 entregas;
    `validate-accessibility` 0/3 (0,0–56,2%).
- **Borrador de ADR:** hoy firmado como
  [`docs/adr/0025-que-bloquea-el-gate.md`](../../docs/adr/0025-que-bloquea-el-gate.md):
  mantiene el gate sin cambios (ADR-0012/0014) y deja trigger, lift, salud y
  tasa como report-only; incluye alternativas y consecuencias.
- **Decisión del mantenedor (19/12/2026):** el gate se queda como está. Se firma
  el ADR-0025 en `docs/adr/0025-que-bloquea-el-gate.md`; no se abre ticket de
  implementación porque la política no cambia. README y GLOSARIO solo se
  actualizan para enlazar la decisión (y decir «H1 ni H2» en las menciones al
  gate); el vocabulario no cambia.
