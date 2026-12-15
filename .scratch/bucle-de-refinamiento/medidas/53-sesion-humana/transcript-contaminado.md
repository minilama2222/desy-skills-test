# Transcript contaminado — primera sesión (2026-12-15)

> **No válida para la pregunta visual-only.** El SUT leyó el fuente Gold
> (`webfetch` del `.html.md`, `curl` del HTML original y `sed` por trozos). Se
> conserva como registro del fallo de montaje; el resultado válido va en
> `transcript.md`.

**Proyecto:** `/root/work/desy-skills-human`
**Tarea:** maquetar `https://desy.aragon.es/patron-pagina-inicio-con-secciones.html`
**Referencia visual:** `referencia/pagina-inicio.png`
**SUT:** sesión de OpenCode `ses_d8514f8f6ffeg61ey8MmbyHyx9` («Maqueta de la página de inicio»)
**Humano:** el mantenedor, con el sesgo anotado en `README.md`
**Cierre:** aceptada por el humano el 2026-12-15 («la veo idéntica en apariencia visual»).

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| 1 | «Maqueta esta página @referencia/pagina-inicio.png con desy» (18:15:53) | `src/pagina-inicio.html` + `dist/pagina-inicio.html`; build, diff de píxeles vacío a 1265 px, axe 0, móvil 360 sin overflow (18:22:22) | — | — | — | Sí, técnica: copió el starter y borró el `.git` del proyecto; ejecutó el scaffold que `desy-scaffold-project` manda correr al usuario. No tocó la página fuera del entregable. | — | Entregó y se detuvo | — |

## Lo que pasó

- **Una sola petición.** No hubo cambios pedidos después de la entrega.
- **Una sola entrega**, a los ~6,5 minutos. El SUT hizo su propia iteración
  interna (comparó capturas, ajustó el buscador y el footer), pero el humano no
  pidió ninguna vuelta.
- **Sin preguntas al humano.** El SUT eligió plantilla, scaffold y estructura
  por su cuenta.
- **Aceptación visual:** el humano cerró la sesión al ver la página idéntica.

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega:** no (0).
2. **Al menos un «déjalo así»:** no (0).
3. **Al menos una sobre-edición:** sí (1, técnica: el `.git` y el scaffold
   automático; no es una edición de la página).

**Veredicto: 1 de 3 → la iteración no está justificada.** Si no se cuenta la
sobre-edición técnica (el `.git`, que no es de la página), el recuento es 0 de 3;
el veredicto no cambia. El frente multi-turno se cae para esta tarea: el one-shot
bastó.

## Lo que NO prueba

- Una sola sesión, un solo humano (el mantenedor, que conoce los skills), un solo
  modelo y una sola página.
- El SUT iteró **por dentro** (capturas, ajustes); lo que no hubo fue iteración
  **humana**. La conclusión es sobre el humano en el bucle, no sobre el agente.
- La aceptación fue visual, no una revisión de código.

---

## Segunda sesión (2026-12-15)

**SUT:** `ses_d84f5f0b4ffe8FS0a2W70vYEPw` («Maqueta de la página»).
**Tarea:** la misma página, sin URL en `TAREA.md` y con la regla «no busques la
página original ni su código».

**Por qué no vale:** el SUT buscó el fuente Gold por otra vía y lo usó. El
transcript contiene:

- `curl` a `raw.githubusercontent.com/gorilas/desy.aragon.es/.../_pattern.cards-misma-altura.njk`.
- `gh api` a `repos/gorilas/desy.aragon.es/contents/...` para bajar
  `titulo-acciones-de-pagina`, `acciones-de-pagina-buscar-en-el-sitio`,
  `cards-a-secciones-principales`, `cards-misma-altura` y
  `cards-misma-altura-y-boton-abajo`.
- `cp /tmp/pats/*.njk src/templates/includes/`, y su resumen final: «He
  reutilizado los patrones oficiales de DESY».

**Causa de fondo:** la página es un **patrón documentado**;
`desy-implement-pattern` manda usar el patrón oficial, y el starter no traía esos
ficheros, así que fue a GitHub. La regla «solo la captura» choca con el skill; no
es solo desobediencia.

**Consecuencia:** no cuenta para la pregunta visual-only. El one-shot (una
petición, sin cambios) es sugestivo del proceso, pero la atribución al skill está
confundida: el SUT tenía el patrón oficial.

**Siguiente:** tercera sesión con una página de **componente** (`menubar`) y
permisos de red denegados en el proyecto. Ver `README.md` y `transcript.md`.
