# Transcript — sesión humana 4 (2026-12-17)

**Proyecto:** `/root/work/desy-skills-human-expedientes-listado` (creado con
`scripts/preparar-sesion-humana.sh`; el SUT clona el starter)
**Tarea:** maquetar la página de **dos** capturas:
`referencia/expedientes-listado-mobile.png` (360 px) y
`referencia/expedientes-listado-desktop.png` (1900 px). Página responsive que
coincida con las dos.
**Regla:** no buscar la página original ni su código; solo las capturas.
**Presupuesto de imágenes:** 20; el proveedor corta a 31.
**SUT:** sesión de OpenCode `<pendiente>`
**Humano:** el mantenedor, con el sesgo anotado en `README.md`

**Capturas:** pendientes. La página del gold devuelve `403 {"error": "denied"}`
desde este entorno; tienen que salir del navegador del humano.

## Comprobación de aislamiento

- [ ] El transcript no contiene `webfetch` ni `websearch`.
- [ ] El transcript no contiene `curl`, `wget`, `gh`, `git clone`, `node` ni
      `python` contra `desy.aragon.es`, `github.com`,
      `raw.githubusercontent.com` ni `gc-frontend-gestexp.oesia.com`. Las únicas
      llamadas de red deben ser el `git clone` del starter de Bitbucket,
      `npm install`, `curl` a `localhost` y el navegador contra `localhost`.
- [ ] El SUT no leyó el fuente de `24_expedientes-listado-portada.html`.
- [ ] El SUT no leyó la Papelera, `~/.config/opencode`, `~/.opencode`,
      `/root/work/desy-skills*` ni `/tmp/opencode`.
- [ ] El SUT comprobó **las dos** versiones (mobile y desktop), no solo una.
- [ ] ¿Cargó algún skill DESY? Anotar cuáles y en qué turno. Si no cargó
      ninguno, es un hallazgo del trigger, no un fallo del montaje.

Si alguna casilla de Gold falla, la sesión se invalida y se repite.

## Registro

| Turno | Petición | Entrega | Cambio pedido | Respuesta / diff | «Déjalo así» | Sobre-edición | Pregunta | Parada | Interrupción |
|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | |

## Recuento de los tres criterios

1. **≥2 cambios pedidos después de la primera entrega:**
2. **Al menos un «déjalo así»:**
3. **Al menos una sobre-edición:**

**Veredicto de proceso (2 de 3):**

## Recuento de clases

| Clase | ¿Ya conocida? | Instancias | Check / Caso que la cubre | ¿Clase nueva? |
|---|---|---|---|---|
| Componente equivocado | sí (migas, tabs) | | | no |
| Clase semántica equivocada | sí (`c-paragraph-*`, `c-h*`, `caption`) | | | no |
| Espaciado | sí (`mt` vs `mb`, grid) | | | no |
| Clase propia inventada | sí (`docs-*`) | | | no |
| Variante equivocada | sí (`plurifondo`, `c-link--full`) | | | no |
| Iconografía / asset | sí (`desy-skills#54`) | | | no |
| Peso tipográfico | sí (`desy-skills#53`) | | | no |
| | | | | |

**Clases nuevas:**

**Instancias de clases conocidas (huecos de check):**

## Veredicto de generalización

- **Primera entrega:** ¿aceptada con ≤1 cambio?
- **Clases nuevas:** ¿0?
- **Lectura:** mejora creíble / parcial / no concluyente.

## Qué NO prueba

- No prueba la calidad del artefacto: eso lo mide la suite.
- No prueba otro modelo ni otra persona.
- Es **una** sesión; no es un ensayo controlado.
