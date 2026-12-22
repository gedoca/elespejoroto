# El Espejo Roto

Página web y demo jugable de *El Espejo Roto*, una aventura gráfica de German Doin.

- `index.html`, `img/`, `fuentes/`: la página.
- `config.js`: lo que se cambia sin tocar la página: PayPal, metas, monto recaudado, planilla y contacto.
- `juego/`: el juego, **cerrado con clave y cifrado** (`c/`). Lo abre `sw.js` en el navegador de quien pone la clave. No se edita acá: se vuelve a generar con `tools/cerrar-web/cerrar-web.mjs`, en la carpeta del juego.
- `juego/src/config.js` queda a la vista porque la portada toma de ahí la planilla. El juego usa su propia copia, que va cifrada: si cambia, hay que generarlo de nuevo.

Es un sitio estático: se publica con GitHub Pages desde la rama `main`, sin compilar nada.

© German Doin. Todos los derechos reservados.

## El día del lanzamiento
1. En `config.js`, `demoAbierta: true`: se va el aviso de "Muy pronto" (o la cuenta regresiva) y aparece el juego.
2. En `index.html`, quitar `noindex` y actualizar las dos descripciones de la cabecera, que dicen "muy pronto".
