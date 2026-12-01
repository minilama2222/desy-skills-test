# Medida del ticket 51 — domicilio postal

No es un Caso del catálogo: es la medida barata que pide el ticket. El fuente que
escribe el SUT se grepa para comprobar que no arrastra el `gap-x-4` del patrón
oficial y que usa el token `gap-x-base`.

- **gap-de-la-rejilla** (Quality): el fuente contiene `gap-x-base`.
- El guard del Framework `tokens-del-sistema` caza cualquier `gap-x-4` en un
  `class="..."`.
