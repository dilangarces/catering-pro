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
- `worker/index.js`: recibe el formulario y lo envía a propuestas@cateringpro.co.
- `worker/borrado.js`: aviso mensual de las solicitudes que hay que borrar.
- `wrangler.jsonc`: configuración de Cloudflare.

Cada texto está dos veces en el HTML, en español (`l-es`) y en inglés (`l-en`). Si cambias uno, cambia el otro.

## Ver el sitio en el computador

```bash
npx wrangler dev
```

El formulario funciona, pero en local el correo no se envía: aparece en la terminal.

## Requisitos de datos personales

Salen de `politica-de-datos.html`. Si cambia la política, cambia también esto.

- Los datos se usan solo para preparar la propuesta, coordinar el evento y mejorar los procedimientos. Nada de publicidad.
- Solo los ven quienes preparan propuestas y coordinan eventos. No se comparten con terceros.
- Las visitas se miden con Cloudflare Web Analytics, sin cookies. Se activa en Cloudflare, no en el código. Si se cambia de herramienta, hay que cambiar la política.
- Quien pide la propuesta elige correo o WhatsApp. En los dos casos la solicitud completa llega por correo a la empresa; con WhatsApp, además se abre el chat.
- El sitio no guarda las solicitudes: las envía por correo y quedan en el buzón de la empresa.
- Las que no terminan en un evento se borran a más tardar 12 meses después del último contacto. El día 15 de cada mes llega un correo a propuestas@cateringpro.co con la fecha de corte y los pasos para borrarlas. El primero llega el 15 de diciembre de 2027. El borrado lo hace una persona y responde a ese correo como constancia.
- Cada solicitud llega con la fecha en que la persona autorizó el uso de sus datos.

## Pendiente

- Confirmar con la empresa los nombres de los platos, los lugares donde han servido y la dirección. Falta también el permiso de quienes salen en las demás fotos; las dos del equipo ya lo tienen.
- Retrato de Humberto Moreno para la página Nosotros.
- Direcciones propias para la versión en inglés, para que Google también la muestre.
- Redirigir cateringparaeventos.com cuando la empresa dé la última confirmación, sin tocar sus registros de correo.
