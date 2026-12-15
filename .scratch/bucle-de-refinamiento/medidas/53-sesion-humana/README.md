# Sesión humana — pre-registro

**Fecha:** 2026-12-14
**Estado:** primera ejecución **contaminada** (2026-12-15); repetición pendiente.
Ver `transcript-contaminado.md` y «Primera ejecución».
**Origen:** grill del 2026-12-14 (preguntas 8, 10, 13 y 14).
**Para qué:** decidir si el flujo iterativo con persona es un agujero real
**antes** de construir nada multi-turno.

## Por qué

No hay ni una sola sesión humana registrada en el repo: lo que hay son
aprobaciones de gate y lanzamientos de suite. Los prompts de los Casos ya son
sintéticos; poner encima un revisor guionizado sería ficción sobre ficción.

## Quién

El mantenedor, haciendo de usuario. **Sesgo anotado:** conoce los skills y sabe
lo que deberían hacer. Por eso la sesión mide **proceso**, no calidad: la
calidad ya la mide la suite.

## Reglas

1. Skill que **no** estés refinando; tarea **real y pendiente** del backlog.
2. No abrir el `SKILL.md` ni los `checks.json` antes ni durante.
3. No arreglar nada a mitad: la sesión es medición, no trabajo.
4. Apuntar literal: cada petición, cada «déjalo así», cada vez que toque algo
   que no pediste, cada vez que pregunte.
5. La sesión acaba cuando la tarea se acepta o se abandona, o a las **5
   peticiones de cambio**, lo que llegue antes. **Sin tope de reloj.** Las
   interrupciones se anotan, no se evitan: el uso real está interrumpido.

## Qué se apunta

| Campo | Ejemplo |
|---|---|
| Petición 1 | «maqueta esta página» |
| Entrega 1 | qué hizo |
| Cambio 1 | «el h1 es demasiado grande» |
| Respuesta | qué tocó (diff) |
| «Déjalo así» | qué discrepancia aceptaste sin tocar |
| Sobre-edición | qué tocó que no pediste |
| Pregunta | si preguntó y qué |
| Parada | si paró al decir «ok» |
| Interrupción | cuándo y qué pasó al volver |

## Cómo se lee (fijado antes de correr)

Cuenta como agujero real si pasan **2 de estas 3**:

1. **≥2 cambios** pedidos después de la primera entrega.
2. Al menos un **«déjalo así»**.
3. Al menos una **sobre-edición**.

Si no pasan 2, la iteración **no está justificada** y el frente se cae. Si sale
ambiguo, también: el defecto es «aún no justificado».

## Qué NO prueba

- No prueba la calidad del artefacto: eso es la suite.
- No prueba otro modelo ni otra persona.
- No prueba que el modo autónomo sea peor: eso exige la misma tarea en los dos
  modos, y es otra medida.

## Primera ejecución (2026-12-15): contaminada

Tarea real: maquetar la página de inicio con secciones en
`/root/work/desy-skills-human`. El SUT recibió **una sola petición** y entregó en
~6,5 minutos; el humano la aceptó como visualmente idéntica.

**Pero la sesión no vale:** el `TAREA.md` incluía la URL del patrón, y el SUT hizo
`webfetch` del `.html.md` y `curl` del HTML original, y lo leyó por trozos. Midió
«adaptar el Gold al starter», no «maquetar solo con una referencia visual». El
registro crudo queda en `transcript-contaminado.md`; el recuento de criterios
**no cuenta** como resultado.

**Causa:** el `TAREA.md` lo escribió el recorder con la URL. La intención del
pre-registro era visual-only; la URL sobraba.

## Repetición (pendiente)

Proyecto reseteado con el starter copiado (sin red para el scaffold), `TAREA.md`
sin URL y la regla «no busques la página original ni su código; usa solo la
captura». Si el SUT hace `webfetch`/`curl` al patrón, la sesión se invalida y se
repite. El resultado válido se apuntará en `transcript.md`.
