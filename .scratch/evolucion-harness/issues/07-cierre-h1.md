# 07: Cierre de H1 — la primera decisión tomada con la tasa

**What to build:** Comprobar que H1 sirvió para algo: que las cuentas están, que
`tasa` las lee, que el ADR está firmado y que **una decisión real** de skill vs
check se tomó leyendo la tasa. Si no hay decisión, H1 es infraestructura sin uso.

**Blocked by:** 01, 02, 03, 04, 05, 06

**Status:** ready-for-human

- [ ] El fichero de versión de una corrida real guarda `correctas/entregas/intentos` y `modelo`
- [ ] `npm run tasa` sobre esa versión da tasa, intervalo y entregas que faltan
- [ ] El ADR-0024 está firmado por el mantenedor
- [ ] Una decisión real (skill o check, o «esta versión está refinada») está registrada en una Petición o en un ciclo, citando la tasa y el intervalo
- [ ] La spec o el README recogen el resultado del cierre

## Notas

- La decisión no tiene que ser un rojo: puede ser «con 9/10 y cota 59,6%, esta
  versión está refinada». Lo que no vale es «hay un comando nuevo».
- Si no aparece ninguna decisión en un ciclo razonable, H1 se queda en
  `ready-for-human` y se dice: la infraestructura existe, el uso no.
