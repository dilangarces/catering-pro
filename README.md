# Catering Pro

Sitio web de Catering Pro, en español e inglés: https://cateringpro.co

Son páginas HTML estáticas y un formulario. No hay que compilar nada.

## Publicar

Lo que llega a `main` se publica en cateringpro.co. Cloudflare está conectado a este repositorio y ejecuta `npx wrangler deploy`. Para probar un cambio antes, súbelo a otra rama.

## Archivos

- `sitio/`: todo lo que se publica.
  - `index.html`, `nosotros.html`, `gastronomia.html`, `galeria.html`, `contacto.html` y `404.html`
  - `estilos.css` y `sitio.js`
  - `img/` y `fonts/`: se guardan 30 días en el navegador. Si cambias una foto, cambia también el `?v=` que lleva en el HTML.
  - `_headers`, `robots.txt` y `sitemap.xml`
- `worker/index.js`: recibe el formulario y lo envía a propuestas@cateringpro.co.
- `wrangler.jsonc`: configuración de Cloudflare.

Cada texto está dos veces en el HTML, en español (`l-es`) y en inglés (`l-en`). Si cambias uno, cambia el otro.

## Ver el sitio en el computador

```bash
npx wrangler dev
```

El formulario funciona, pero en local el correo no se envía: aparece en la terminal.

## Pendiente

- Confirmar con la empresa los nombres de los platos, los lugares donde han servido, la dirección y el permiso de las personas que salen en las fotos.
- Retrato de Humberto Moreno para la página Nosotros.
- Política de tratamiento de datos, y su enlace en el formulario.
- Direcciones propias para la versión en inglés, para que Google también la muestre.
- Redirigir cateringparaeventos.com cuando la empresa dé la última confirmación.
