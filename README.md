# Catering Pro

Sitio web de Catering Pro, en español e inglés: https://cateringpro.co

Son páginas HTML estáticas y un formulario. No hay que compilar nada.

## Publicar

Lo que llega a `main` se publica en cateringpro.co. Cloudflare está conectado a este repositorio y ejecuta `npx wrangler deploy`. Para probar un cambio antes, súbelo a otra rama.

## Archivos

- `sitio/`: todo lo que se publica.
  - `index.html`, `nosotros.html`, `gastronomia.html`, `galeria.html`, `contacto.html`, `politica-de-datos.html` y `404.html`
  - `estilos.css` y `sitio.js`
  - `img/` y `fonts/`: se guardan 30 días en el navegador. Si cambias una foto, cambia también el `?v=` que lleva en el HTML.
  - `_headers`, `robots.txt` y `sitemap.xml`
- `worker/index.js`: recibe el formulario y lo envía a comercial@cateringparaeventos.com.
- `wrangler.jsonc`: configuración de Cloudflare.

Cada texto está dos veces en el HTML, en español (`l-es`) y en inglés (`l-en`). Si cambias uno, cambia el otro.

## Ver el sitio en el computador

```bash
npx wrangler dev
```

El formulario funciona, pero en local el correo no se envía: aparece en la terminal.

## Pendiente

- Confirmar con la empresa los nombres de los platos, los lugares donde han servido y la dirección. Falta también el permiso de quienes salen en las demás fotos; las dos del equipo ya lo tienen.
- Retrato de Humberto Moreno para la página Nosotros.
- Completar los dos datos resaltados en `politica-de-datos.html` antes de publicar: razón social con NIT, y fecha de publicación.
- Direcciones propias para la versión en inglés, para que Google también la muestre.
- Redirigir cateringparaeventos.com cuando la empresa dé la última confirmación, sin tocar sus registros de correo: ahí llegan las solicitudes.
