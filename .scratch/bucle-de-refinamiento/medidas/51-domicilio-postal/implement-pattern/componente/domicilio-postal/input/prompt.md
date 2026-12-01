Implementa el patrón atómico DESY «Domicilio postal» en una página de un
proyecto `desy-html` ya inicializado.

Contexto:
- La librería es `desy-html`; escribe el fuente en `src/`.
- El patrón pide calle, número, piso, puerta, código postal, provincia y
  municipio.
- Puedes partir del código del patrón oficial (`patrones-domicilio-postal`) y
  adaptarlo a la página. Usa los macros de `desy-html` para los campos.
- Agrupa los campos en un `fieldset` con su `legend` oculto visualmente
  (`sr-only`) y mantén la rejilla del patrón en el fuente.

Requisitos:
- Usa los tokens de espaciado del sistema.
- No inventes props que el macro no acepte.
