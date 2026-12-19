# 08: Juez ayudante de texto (H3)

**What to build:** Un comando a demanda que lea el Artefacto de una Ejecución,
los Checks fallidos, la rúbrica y la sección del skill citada, y escriba una nota
de opinión. **No** puntúa, no entra en el Scorecard y no bloquea nada.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] `npm run juez -- --skill <skill> --case <caso>` lee una Ejecución (la última por defecto; `--ejecucion <n>` para otra)
- [ ] Escribe `reports/juez/<skill>/<caso>.md` con «lo que veo», «lo que me chirría» (con la línea citada) y «lo que no puedo saber»
- [ ] No devuelve Grade, veredicto ni nota numérica; no escribe el Scorecard
- [ ] No entra en `suite` ni en `precommit`; sale con `0` salvo error de uso
- [ ] Modelo fijado: `Qwen3-235B-A22B-Instruct-2507`; el id se escribe en la cabecera de la nota
- [ ] Tests: el comando no toca `reports/suite` ni `reports/ejecuciones`; la nota tiene las tres secciones; sin red en los tests (doble del cliente)
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño vive en `spec.md`, «Juez ayudante (H3, no H1)».
- Es un ayudante, no una tercera capa: si el humano no lo usa, no pasa nada; si
  lo usa, decide él.

## Comments

### 19/12/2026 — H3 abierto

El mantenedor abre H3 y aprueba este ticket el 19/12/2026; queda listo para
implementar.
