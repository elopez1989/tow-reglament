# Códex del club TOW

Web estática en castellano y valenciano para consultar Warhammer: The Old World. No oficial.

## Arrancar
    npx serve web

Usa `fetch`, así que necesita un servidor; no funciona abriendo el fichero con doble clic. Para publicarla, sube la carpeta `web/` a GitHub Pages, Netlify, etc.

## Qué editar
- `datos/glosario.tsv`: nombres, una línea `inglés=castellano=valenciano`. Después, `node build.mjs`.
- `web/resumenes.json`: resúmenes de reglas (`n` en inglés y minúsculas, `es`, `va`). No hace falta regenerar.
- `web/index.html`: interfaz y chuleta de mesa (`MESA`).

## Actualizar puntos y perfiles
    git clone --depth 1 https://github.com/nthiebes/old-world-builder ../old-world-builder
    npm install
    node build.mjs ../old-world-builder

## Licencias
Datos de Old World Builder, CC BY 4.0: mantén la atribución del pie. Warhammer: The Old World es © Games Workshop.
Escribe los resúmenes con tus palabras; no copies ni traduzcas el texto de los libros o de tow.whfb.app.
