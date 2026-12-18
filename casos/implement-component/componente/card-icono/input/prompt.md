En la página de inicio necesito la lista de tres accesos directos: «Mis
notificaciones y comunicaciones», «Mis trámites» y «Mis citas previas». Cada
acceso es una card con un icono a la izquierda, el título enlazado, un párrafo de
descripción y una línea de detalle:

- **Mis notificaciones y comunicaciones** — «Acepta y consulta las notificaciones
  telemáticas.» Tienes 4 notificaciones sin leer. Actualmente no tienes
  comunicaciones sin leer.
- **Mis trámites** — «Consulta tus trámites con el Gobierno de Aragón.» No tienes
  trámites activos.
- **Mis citas previas** — «Solicita, consulta y gestiona tus citas previas.»
  Tienes 3 citas previas próximas.

La card entera se puede pinchar y se resalta al pasar el ratón. **Estas cards no
llevan botón ni otros enlaces dentro: el título es el único enlace**, así que el
patrón «todo el card clicable» es el correcto. El icono es decorativo y mide 24
px en móvil y 36 px en escritorio. «4 notificaciones» va en `<strong>`
(semibold, sin `font-bold`). La lista va
en una lista semántica.

Contexto:
- Proyecto DESY ya inicializado (`desy-html`), escribe el componente.
- La librería es `desy-html`.
- Solo la lista de cards; no la página entera.

Escribe el componente en un fichero nuevo dentro de `src/`. Lo que quede solo en
el chat no cuenta.
