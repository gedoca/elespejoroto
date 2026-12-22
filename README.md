# El Espejo Roto

Página web y demo jugable de *El Espejo Roto*, una aventura gráfica de German Doin.

- `index.html`, `img/`, `fuentes/`: la página.
- `config.js`: lo que se cambia sin tocar la página: PayPal, metas, monto recaudado, planilla y contacto.
- `juego/`: el juego. Se configura en `juego/src/config.js`.

Es un sitio estático: se publica con GitHub Pages desde la rama `main`, sin compilar nada.

© German Doin. Todos los derechos reservados.

## El día del lanzamiento
1. En `config.js`, `demoAbierta: true`: se va el aviso de "Muy pronto" (o la cuenta regresiva) y aparece el juego.
2. En `index.html`, quitar `noindex` y actualizar las dos descripciones de la cabecera, que dicen "muy pronto".
