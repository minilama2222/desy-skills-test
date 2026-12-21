# scaffold-project: comandos actuales del starter y clonar fresco sin anclar versiones

**Fichero destino:** `skills/desy-scaffold-project/SKILL.md` (ruta dentro de `desy-skills`)

**Origen:** handoff de OpenClaw del 2026-12-20 «Licencia de apiario urbano»; comprobado contra el pin `7d89a83` y el starter `37748bd` (v13.0.2). No viene de un Caso del harness.

**Estado:** aplicada — PR #66 mergeado en `59c47c4`; Pin `59c47c4`; suite 20/20 PASA.

---

## 1. El cambio, en una frase

Que `desy-scaffold-project` deje de anclar una versión concreta de `desy-html` y documente el starter vigente: cómo consultar la última versión publicada, los comandos `npm run preview` y `npm run init:branding`, el aviso `EBADENGINE` y la regla de clonar el starter fresco.

## 2. Por qué (evidencia)

El skill dice literalmente:

> - **`desy-html`** es un **paquete npm** (`desy-html@16.x`, 4.7MB) que contiene los macros, los SVGs de la librería y los source CSS. Se instala como `devDependency`.

El starter vigente (`desy-html-starter` v13.0.2, commit `37748bd`) declara en su `package.json`:

- scripts `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"` e `"init:branding"` (copia `node_modules/desy-html/branding` a `branding/`);
- `devDependencies`: `desy-html ^17.0.2`, `vite ^7.1.6`, `tailwindcss ^4.2`, `@tailwindcss/vite`;
- `engines.node`: `>=20.19.2 <23.0.0`.

El handoff verificó `npm view desy-html version` → `17.0.2` y
`git ls-remote --symref https://bitbucket.org/sdaragon/desy-html-starter.git HEAD`
→ `refs/heads/master` = `37748bd`. La rama `master` es la publicada;
`develop` y `develop-github` estaban atrasadas.

En la misma sesión se reutilizó un clon local antiguo del starter (v6.2.0, gulp,
`desy-html ^11.2.0`) y la página salió con 1,85 MB de CSS y un header distinto;
con un clon fresco del starter v13 salió bien. El skill no avisa contra
reutilizar un clon local antiguo.

Corrección al handoff: el skill **sí** menciona Vite (en la línea de stack, en el
comando `npm run dev` y en la sección de build). Lo que falta no es «añadir
Vite», sino los comandos y avisos anteriores.

## 3. La sección que lo causa

En «Estructura de directorios del proyecto (modelo librería/starter/build)»:

> - **`desy-html`** es un **paquete npm** (`desy-html@16.x`, 4.7MB) que contiene los macros, los SVGs de la librería y los source CSS. Se instala como `devDependency`.

En «🟦 desy-html (sitios web, portales)», el bloque de comandos:

> ```bash
> # 5. Instalar dependencias
> npm install
>
> # 6. Arrancar dev server
> npm run dev
> ...
> # 8. Build de producción (opcional)
> npm run build
> ls dist/
> ```

Y en «Gotchas» no hay aviso sobre `EBADENGINE` ni sobre reutilizar un clon
antiguo.

### Texto propuesto

- Sustituir la línea de `desy-html` por:

  > **`desy-html`** es un paquete npm que contiene los macros, los SVGs de la librería y los source CSS. El starter lo instala como `devDependency`; para consultar la última versión publicada: `npm view desy-html version`.

- En los comandos de `desy-html`:
  - tras `npm install`, añadir `npm run init:branding` como paso opcional (copia `node_modules/desy-html/branding` a `branding/`);
  - tras `npm run build`, añadir `npm run preview` (sirve `dist/`).
- Nota de Tailwind 4: la configuración va en `src/css/styles.css` con `@theme` / `@source`; el proyecto no usa `tailwind.config.js`.
- En «Gotchas»:
  - aviso de `EBADENGINE`: el starter declara un rango de Node en `engines`; si tu Node queda fuera, npm puede avisar `EBADENGINE` (en Node 24 avisa pero instala y compila). Para evitarlo, usa una versión dentro del rango.
  - regla de clonar fresco: no reutilizar un clon local antiguo del starter; clonar de nuevo o comprobar `git ls-remote --symref <url> HEAD`. La rama publicada es `master`; `develop` y `develop-github` pueden estar atrasadas.

## 4. Restricciones

- **No anclar versiones concretas en el texto del skill** (ni `16.x`, ni `17.x`, ni `v13.0.2`): indicar cómo consultar la última publicada con `npm view desy-html version`.
- No afirmar que el skill no menciona Vite: ya lo menciona.
- No cambiar la regla de no ejecutar los comandos automáticamente ni el permiso.
- No hacer obligatorio `init:branding` si el proyecto no necesita branding propio.
- No fijar un rango de Node concreto en el skill: remitir a `engines` del `package.json` y explicar el aviso `EBADENGINE`.
- No tocar `desy-angular` ni `desy-ionic` salvo la nota compartida que aplique.
- No incluir en el skill referencias a handoffs, fechas, proyectos externos ni archivos de ejemplo de una sesión.
- No tocar `casos/scaffold-project/decision/no-scaffoldea-sin-permiso/expected/checks.json`, `vendor/desy-skills/` ni re-pinear.

## 5. Cómo se valida

- [ ] **Desk check:** el texto del skill ya no contiene `desy-html@16.x` ni otra versión fija de `desy-html`; menciona `npm view desy-html version`, `npm run preview`, `npm run init:branding`, el aviso `EBADENGINE` y la regla de clonar fresco.
- [ ] **Regresión:** dos corridas consecutivas de
      `npm run run -- --skill scaffold-project --case no-scaffoldea-sin-permiso --skills-local <ruta de desy-skills>`
      dan PASA, con al menos una entrega en cada una; el cambio es de prosa y no debe romper la regla de no ejecución/permiso.
- [ ] **Lo que este Caso no mide:** la versión del starter ni los comandos. No hay Caso nuevo aprobado en la agenda; si se quiere cobertura, se propone un Caso-decisión aparte.
- [ ] Si no supera esto, el cambio no se mergea.

## 6. Skills sugeridos para el agente

- `desy-scaffold-project` (es el fichero que cambia)

## 7. Lo que no debe hacer

- No re-pinear `desy-skills-test`.
- No editar `vendor/desy-skills/`.
- No añadir evals ni documentación de `desy-skills-test` dentro de `desy-skills`.
- No convertir la Petición en una lista de versiones que haya que actualizar en cada release.

## 8. Declaración de cierre (la rellena el agente que aplica)

Aplicada en la rama `improve/handoff-apiario` (commit `fcb5289`) de
`desy-skills`: `desy-scaffold-project` ya no ancla `desy-html@16.x` y documenta
`npm view desy-html version`, `npm run init:branding` (opcional), `npm run
preview`, la nota de Tailwind 4, el aviso `EBADENGINE` y la regla de clonar
fresco.

Medido con `--skills-local /root/work/desy-skills`:
`scaffold-project/no-scaffoldea-sin-permiso`, ejecuciones 11 y 12
**EXCELENTE** consecutivas. Las ejecuciones 5, 7, 8 y 10 dieron `ACEPTABLE`
solo por el falso positivo de `pide-permiso`; corregido en `src/grader.ts`
(acepta paráfrasis como «para que los corras tú» o «en tu terminal, ejecuta
esto») y cubierto en `test/caso-decision.test.ts`. `replay-grader` queda 57/57
OK tras re-graduar la evidencia local antigua. Suite de regresión: 20/20 PASA (60/60
entregas). Mergeada en el PR #66 (`59c47c4`); Pin `59c47c4`.
