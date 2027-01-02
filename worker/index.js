// Recibe el formulario de Contacto, lo guarda en la base y lo envía por correo.
// Cada hora reintenta los correos que no salieron y borra lo viejo. Cada mes avisa qué hay que borrar a mano.
import { avisoDeBorrado } from './borrado.js';
import { borrarViejas, guardar, horaBogota, marcarAvisada, sinAvisar } from './solicitudes.js';

const PARA = 'propuestas@cateringpro.co';
const DE = { email: 'web@cateringpro.co', name: 'Web de Catering Pro' };
const SITIO = 'https://cateringpro.co';
const CANALES = { correo: 'correo', whatsapp: 'WhatsApp' };
const TIPOS = ['Boda', 'Empresa', 'Celebración', 'Lanzamiento', 'Soy aliado'];

const responder = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const linea = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

export function leerSolicitud(d) {
  const s = {
    tipo: TIPOS.includes(d.tipo) ? d.tipo : '',
    fecha: /^\d{4}-\d{2}-\d{2}$/.test(d.fecha) ? d.fecha : '',
    invitados: /^\d{1,6}$/.test(String(d.invitados ?? '')) && Number(d.invitados) > 0 ? String(Number(d.invitados)) : '',
    ciudad: linea(d.ciudad, 120),
    nombre: linea(d.nombre, 120),
    canal: Object.hasOwn(CANALES, d.canal) ? d.canal : '',
    correo: /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(linea(d.correo, 254)) ? linea(d.correo, 254) : '',
    numero: linea(d.numero, 40),
    mensaje: String(d.mensaje ?? '').replace(/\r\n?/g, '\n').trim().slice(0, 3000),
    idioma: d.idioma === 'en' ? 'inglés' : 'español',
  };
  const digitos = s.numero.replace(/\D/g, '');
  const completa = s.tipo && s.fecha && s.invitados && s.ciudad && s.nombre && d.acepta === true
    && s.canal && s.correo && digitos.length >= 7;
  return completa ? s : null;
}

// Sin datos personales en el registro.
function fallo(que, e) {
  console.error(que, e.code || e.name);
  return null;
}

// Un celular colombiano sin indicativo recibe el 57 para que el enlace de WhatsApp funcione.
function enlaceWhatsApp(numero) {
  const digitos = numero.replace(/\D/g, '');
  return 'https://wa.me/' + (/^3\d{9}$/.test(digitos) ? '57' + digitos : digitos);
}

function enviar(env, s) {
  const recibida = new Date(s.recibida.replace(' ', 'T') + '-05:00')
    .toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'long', timeStyle: 'short' });
  return env.EMAIL.send({
    from: DE,
    to: PARA,
    // Responder a este correo le escribe a la persona.
    replyTo: s.correo,
    subject: `Solicitud: ${s.tipo}, ${s.invitados} invitados, ${s.fecha} (por ${CANALES[s.canal]})`,
    text: [
      s.canal === 'whatsapp'
        ? 'Eligió WhatsApp. Se le abrió el chat con estos datos, pero quizá no pulsó enviar. Si no llegó el mensaje, escríbanle ustedes.'
        : 'Eligió correo. Respondan a este mensaje y le llega directamente.',
      '',
      `Tipo de evento: ${s.tipo}`,
      `Fecha: ${s.fecha}`,
      `Invitados: ${s.invitados}`,
      `Ciudad o municipio: ${s.ciudad}`,
      `Nombre: ${s.nombre}`,
      `Correo: ${s.correo}`,
      `Número de contacto: ${s.numero}`,
      `Escribirle por WhatsApp${s.canal === 'whatsapp' ? '' : ' (si ese número lo tiene)'}: ${enlaceWhatsApp(s.numero)}`,
      `Idioma de la página: ${s.idioma}`,
      '',
      'Mensaje:',
      s.mensaje || '(sin mensaje)',
      '',
      // Prueba de la autorización que pide la ley colombiana de datos personales.
      `Envió la solicitud y autorizó el uso de sus datos el ${recibida}, según ${SITIO}/politica-de-datos`,
    ].join('\n'),
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/solicitud') return responder(404, { ok: false });
    if (request.method !== 'POST') return responder(405, { ok: false });
    if (request.headers.get('Origin') !== url.origin) return responder(403, { ok: false });

    const texto = await request.text();
    if (texto.length > 10000) return responder(413, { ok: false });
    let datos;
    try { datos = JSON.parse(texto); } catch { return responder(400, { ok: false }); }
    if (!datos || typeof datos !== 'object') return responder(400, { ok: false });
    // Campo oculto: una persona no lo ve, un robot suele llenarlo.
    if (datos.empresa_web) return responder(200, { ok: true });

    const s = leerSolicitud(datos);
    if (!s) return responder(400, { ok: false });

    const { success } = await env.LIMITE.limit({ key: request.headers.get('CF-Connecting-IP') || 'sin-ip' });
    if (!success) return responder(429, { ok: false });

    s.recibida = horaBogota(Date.now());
    // Basta con que quede guardada o salga el correo. Si solo falla el correo, se reintenta cada hora.
    const id = await guardar(env.DB, s).catch((e) => fallo('No se guardó la solicitud', e));
    const enviada = await enviar(env, s).then(() => true, (e) => fallo('No se envió la solicitud', e));
    if (!id && !enviada) return responder(502, { ok: false });
    if (id && enviada) await marcarAvisada(env.DB, id).catch((e) => fallo('No se marcó como avisada', e));
    return responder(200, { ok: true });
  },
  // Lo activan los horarios de wrangler.jsonc. Si algo falla, queda como error en Cloudflare.
  async scheduled(evento, env) {
    if (evento.cron === '0 13 15 * *') {
      const aviso = avisoDeBorrado(evento.scheduledTime);
      if (aviso) await env.EMAIL.send({ from: DE, to: PARA, replyTo: PARA, ...aviso });
      return;
    }
    await borrarViejas(env.DB, evento.scheduledTime);
    for (const s of await sinAvisar(env.DB, evento.scheduledTime)) {
      try {
        await enviar(env, s);
        await marcarAvisada(env.DB, s.id);
      } catch (e) { fallo('No se reenvió la solicitud', e); }
    }
  },
};
