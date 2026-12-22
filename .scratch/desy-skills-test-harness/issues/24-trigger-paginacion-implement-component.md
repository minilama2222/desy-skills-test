# 24: Añadir un prompt de paginación al set de trigger de `implement-component`

**What to build:** Añadir a `triggers/implement-component.json` un prompt de
«debe disparar» que reproduzca la petición de paginación de
`implement-component/paginacion-estado` (paginación de 64 elementos, 10 por
página, desplegable, «Anterior» deshabilitado y «Siguiente» activo), para que
`npm run trigger -- --skill implement-component` detecte si el skill deja de
dispararse. Mantener los dos prompts existentes.

**Blocked by:** —

**Status:** needs-triage

- [ ] Añadir a `triggers/implement-component.json` el prompt `paginacion-estado` con `"debe": true`
- [ ] Mantener `boton-primario` (`debe: true`) y `recomendar-libreria` (`debe: false`)
- [ ] Verificar que el set carga y pasan `npm test` y `npm run typecheck`
- [ ] Correr `npm run trigger -- --skill implement-component` y registrar la línea base
- [ ] No tocar Casos, Checks, rúbricas ni `desy-skills`
- [ ] No implementar hasta superar el gate humano

## Origen

Acta de la mesa
[`trigger-paginacion-estado.md`](../../mesa-de-reports/sesiones/trigger-paginacion-estado.md),
pista 7, clasificada como `harness`/`juez`. Petición relacionada:
[`peticion-trigger-implement-component-paginacion.md`](../../bucle-de-refinamiento/peticiones/peticion-trigger-implement-component-paginacion.md).

## La evidencia

En la suite del árbol `3748f3be`, `implement-component/paginacion-estado` tuvo 4
intentos con el mismo prompt: la Ejecución 1 entregó EXCELENTE sin invocar
ningún skill (`flujoObservado: []`) y las Ejecuciones 2–4 invocaron
`preflight-check → implement-component → validate-accessibility`. El set actual
`triggers/implement-component.json` solo prueba botón primario y recomendar
librería; no cubre paginación.
