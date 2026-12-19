# 07: Cierre de H1 — la primera decisión tomada con la tasa

**What to build:** Comprobar que H1 sirvió para algo: que las cuentas están, que
`tasa` las lee, que el ADR está firmado y que **una decisión real** de skill vs
check se tomó leyendo la tasa. Si no hay decisión, H1 es infraestructura sin uso.

**Blocked by:** 01, 02, 03, 04, 05, 06

**Status:** done

- [x] El fichero de versión de una corrida real guarda `correctas/entregas/intentos` y `modelo`
- [x] `npm run tasa` sobre esa versión da tasa, intervalo y entregas que faltan
- [x] El ADR-0024 está firmado por el mantenedor
- [x] Una decisión real (skill o check, o «esta versión está refinada») está registrada en una Petición o en un ciclo, citando la tasa y el intervalo
- [x] La spec o el README recogen el resultado del cierre

## Notas

- La decisión no tiene que ser un rojo: puede ser «con 9/10 y cota 59,6%, esta
  versión está refinada». Lo que no vale es «hay un comando nuevo».
- Si no aparece ninguna decisión en un ciclo razonable, H1 se queda en
  `ready-for-human` y se dice: la infraestructura existe, el uso no.

## Comments

- 19/12/2026: cierre de H1 con la primera versión real medida con
  `deepinfra/deepseek-ai/DeepSeek-V4.1-Flash-1214` y cuentas:
  `reports/versiones/43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385.json`
  (pin `7d89a83`), con `modelo` y `correctas/entregas/intentos` en sus 4 corridas
  (cuatro suites de `--n 3`, 11/12 correctas, 12 intentos). `npm run tasa --
  --version 43d7db7431198c0ba6c6a131418f4f882aa9d80721c783055ec999afbd262385`
  da 11/12 (91,7%), Wilson 95% 64,6–98,5%, tasa de entrega 100,0%, 0 entregas
  que faltan y nivel `refinado`; cubierto por `test/tasa.test.ts`,
  `test/tasa-cli.test.ts` y `test/versiones.test.ts`. El ADR-0024 está firmado
  por el mantenedor el 19/12/2026. La decisión real se registró en
  `.scratch/bucle-de-refinamiento/ciclos/cierre-h1-eleccion-de-componente.md`
  citando tasa e intervalo, acotada al Caso medido; el README la recoge en
  `## La tasa` con enlace al ciclo. Sin cambio de skill ni de check por el fallo
  aislado de 1 de 12 entregas. `npm run verificar-acentos`,
  `npm run verificar-readme`, `npm run verificar-tracker`, `npm test`,
  `npm run typecheck` y `npm run precommit` en verde.
