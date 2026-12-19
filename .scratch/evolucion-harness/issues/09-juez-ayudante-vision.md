# 09: Juez ayudante de visión (H3)

**What to build:** Un comando a demanda que capture la página generada a la
anchura del Gold, la compare con el Gold-imagen y escriba una nota de opinión.
**No** puntúa, no entra en el Scorecard y no bloquea nada.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] `npm run juez-visual -- --skill <skill> --case <caso>` captura la página generada con `agent-browser` a la anchura de `gold.captura.json`
- [ ] Guarda la captura junto a la nota (`reports/juez/<skill>/<caso>-visual/`)
- [ ] Escribe «lo que coincide», «lo que difiere» (por región) y «lo que no puedo saber»; sin Grade ni nota numérica
- [ ] Sólo Caso-página: un Caso-componente necesita un render que hoy no existe
- [ ] Modelo fijado: `Qwen3-VL-235B-A22B-Instruct`; el id y la anchura se escriben en la cabecera
- [ ] No entra en `suite` ni en `precommit`; no toca el Scorecard
- [ ] Tests: la captura se hace contra un HTML de fixture; el cliente del modelo es un doble; sin red
- [ ] `npm test` y `npm run typecheck` en verde

## Notas

- El diseño vive en `spec.md`, «Juez ayudante de visión (H3, no H1)».
- Complementa a los Checks de fidelidad estructural; no los sustituye.
- Si el Gold y la página no comparten anchura, la nota no vale: la anchura va en
  la cabecera.
- **Extensión posterior (19/12/2026):** comparar mobile y desktop (varias
  anchuras por Caso) queda fuera de este ticket. Requiere antes un Gold
  multi-viewport (un `gold.*.png` y su manifiesto por anchura, con
  `capturar-gold`/`verificar-captura-gold` adaptados) y decidir qué imagen se
  adjunta al SUT; cuando exista, el juez visual podrá comparar cada captura con
  su Gold por viewport y escribir la anchura en la cabecera.

## Comments

### 19/12/2026 — H3 abierto

El mantenedor abre H3 y aprueba este ticket el 19/12/2026; queda listo para
implementar.
