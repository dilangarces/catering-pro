# Catering Pro

Sitio web de Catering Pro, en español e inglés. Son páginas HTML estáticas: no hay que instalar ni compilar nada.

En línea (versión de revisión): https://clientes.dilangarces.com/catering-pro/

## Archivos

- `sitio/`: todo lo que va al hosting, en la carpeta `catering-pro`. Nada fuera de `sitio/` se publica.
  - `index.html`, `nosotros.html`, `gastronomia.html`, `galeria.html`, `contacto.html`
  - `estilos.css` y `sitio.js`
  - `img/` y `fonts/`
  - `.htaccess`: tipos de archivo y caché

## Ver el sitio en el computador

```bash
python3 -m http.server 8000 --directory sitio
```

Luego abre http://localhost:8000

## Pendiente antes de la versión final

- El formulario de contacto todavía no envía las solicitudes.
- Las páginas llevan `noindex`, para que Google no las muestre durante la revisión.
- Al mover el sitio a otro dominio, cambiar la dirección de `og:image` en las cinco páginas.
