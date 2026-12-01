# Medida del ticket 51 — domicilio postal

No es un Caso del catálogo: es la medida barata que pide el ticket, fuera de
`casos/` y de la suite. El fuente que escribe el SUT se grepa para comprobar que
no arrastra el `gap-x-4` del patrón oficial y que usa `gap-x-base`.

## Comando

```bash
# Sobre la rama del cambio
npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts \
  /root/work/desy-skills-domicilio 1 2

# Sobre el pin, sin --skills-local
npx tsx .scratch/bucle-de-refinamiento/medidas/51-domicilio-postal/medir.ts --pin 2 1
```

El tercer argumento es el número de intentos; el cuarto, el primero de ellos.

## Resultado

### Rama `improve/patron-domicilio-gap`

Commit `54fd180` sobre `aa2d389`, árbol
`ba0aced9a9147b3e40862921e669841c83955b5a7b665af6fba1dcdadb032c51`.

| Intento | Grade | Entrega | `gap-x-4` en clases | `gap-x-base` en clases |
|---|---|---|---|---|
| 1 | EXCELENTE | con-artefacto | 0 | 3 |
| 2 | EXCELENTE | con-artefacto | 0 | 3 |

Las dos dejan un comentario Nunjucks que **nombra** `gap-x-4` para decir que se
tradujo; el grep de clases lo excluye con `sinComentariosNunjucks`, porque lo
comentado no se renderiza.

### Pin `0bc61cf` (PR #49 mergeado)

| Intento | Grade | Entrega | `gap-x-4` en clases | `gap-x-base` en clases |
|---|---|---|---|---|
| 1 | EXCELENTE | con-artefacto | 0 | 2 |
| 2 | EXCELENTE | con-artefacto | 0 | 3 |

En el pin las dos entregas pasan `tokens-del-sistema` y `gap-de-la-rejilla`, y
**ni siquiera el texto nombra `gap-x-4`**.

El `ejecucion.json` de cada intento se queda fuera del repo: lleva el transcript
completo del SUT y pesa cientos de KB. El fuente entregado sí se versiona.
