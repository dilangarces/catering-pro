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
- `worker/index.js`: recibe el formulario, lo guarda en la base y lo envía a propuestas@cateringpro.co. Si el correo falla, lo reintenta cada hora.
- `worker/solicitudes.js` y `worker/tablas.sql`: la base y su estructura.
- `worker/borrado.js`: aviso mensual de las solicitudes que hay que borrar.
- `wrangler.jsonc`: configuración de Cloudflare.

Cada texto está dos veces en el HTML, en español (`l-es`) y en inglés (`l-en`). Si cambias uno, cambia el otro.

## Ver el sitio en el computador

```bash
npx wrangler d1 execute catering-pro-solicitudes --local --file worker/tablas.sql   # solo la primera vez
npx wrangler dev
```

El formulario funciona, pero en local el correo no se envía: aparece en la terminal. La base local es de prueba, no la real.

## Ver las solicitudes

En [Cloudflare](https://dash.cloudflare.com/?to=/:account/workers/d1): Storage & Databases, D1, `catering-pro-solicitudes`, Explore Data, tabla `solicitudes`. Solo entra quien tenga acceso a esa cuenta; el sitio no muestra la base en ninguna dirección.

Nunca subas aquí una copia de la base: este repositorio es público.

## Requisitos de datos personales

Salen de `politica-de-datos.html`. Si cambia la política, cambia también esto.

- Los datos se usan solo para preparar la propuesta, coordinar el evento y mejorar los procedimientos. Nada de publicidad.
- Solo los ven quienes preparan propuestas, coordinan eventos o administran el sitio. No se comparten con terceros.
- Las visitas se miden con Cloudflare Web Analytics, sin cookies. Se activa en Cloudflare, no en el código. Si se cambia de herramienta, hay que cambiar la política.
- El correo y el número de WhatsApp son obligatorios. Quien pide la propuesta elige por cuál quiere la respuesta. En los dos casos la solicitud completa llega por correo a la empresa; con WhatsApp, además se abre el chat.
- Cada solicitud queda en tres lugares: la base del sitio, el buzón de la empresa y, si eligió WhatsApp, el chat. Si alguien pide corregir o borrar sus datos, hay que hacerlo en los tres.
- La base borra sola cada solicitud antes de cumplir 12 meses, también las de quienes contrataron. Lo que la empresa deba conservar de ellos queda en su correo y en sus documentos.
- En el correo y en WhatsApp, las que no terminan en un evento se borran a más tardar 12 meses después del último contacto. El día 15 de cada mes llega un correo a propuestas@cateringpro.co con la fecha de corte y los pasos para borrarlas. El primero llega el 15 de diciembre de 2027. El borrado lo hace una persona y responde a ese correo como constancia.
- Cada solicitud llega con la fecha en que la persona autorizó el uso de sus datos.

## Pendiente

- Confirmar con la empresa los nombres de los platos, los lugares donde han servido y la dirección. Falta también el permiso de quienes salen en las demás fotos; las dos del equipo ya lo tienen.
- Retrato de Humberto Moreno para la página Nosotros.
- Direcciones propias para la versión en inglés, para que Google también la muestre.
- Redirigir cateringparaeventos.com cuando la empresa dé la última confirmación, sin tocar sus registros de correo.
