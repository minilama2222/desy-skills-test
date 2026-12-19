# 02: ADR-0024 — el criterio de «refinado» es una tasa con intervalo

**What to build:** Escribir `docs/adr/0024-criterio-de-tasa.md` con la decisión
del grill: dos niveles, definiciones, acumulación por versión y modelo, gate
intacto en H1 y la consecuencia del 8/10.

**Blocked by:** —

**Status:** ready-for-agent

- [ ] El ADR existe y sigue la forma de los ADR del repo: contexto, decisión, alternativas descartadas, consecuencias
- [ ] Declara `tasa de acierto = correctas / entregas` y `tasa de entrega = entregas / intentos`, sin mezclarlas
- [ ] Declara los dos niveles: chequeo rápido (3/3 en dos corridas) y refinado (Wilson 95% ≥ 0,5 con ≥10 entregas)
- [ ] Declara la acumulación por `arbolHash` y `modelo`, y el reinicio al cambiar cualquiera de los dos
- [ ] Declara que el gate no cambia en H1
- [ ] Incluye la tabla 3/3, 4/4, 6/6, 8/10 y 9/10, y dice que 8/10 no declara refinado
- [ ] Enlaza el ticket 41 y los ADR-0007, 0014 y 0016
- [x] El mantenedor revisa y firma el umbral antes de mergear (19/12/2026)

## Notas

- Firmado por el mantenedor el 19/12/2026: el umbral de H1 queda como está
  (Wilson 95% ≥ 0,5 con ≥10 entregas acumuladas).
- El ADR no implementa nada: fija la vara. Los tickets 03–05 la construyen.
- Si el mantenedor cambia el umbral al firmar, se cambia el ADR y el ticket 05;
  no se deja la contradicción.
