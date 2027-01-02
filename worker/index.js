// Recibe el formulario de Contacto y lo envía por correo. Cada mes avisa qué solicitudes hay que borrar.
import { avisoDeBorrado } from './borrado.js';

const PARA = 'propuestas@cateringpro.co';
const DE = { email: 'web@cateringpro.co', name: 'Web de Catering Pro' };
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
    whatsapp: linea(d.whatsapp, 40),
    mensaje: String(d.mensaje ?? '').replace(/\r\n?/g, '\n').trim().slice(0, 3000),
    idioma: d.idioma === 'en' ? 'inglés' : 'español',
  };
  const digitos = s.whatsapp.replace(/\D/g, '');
  const completa = s.tipo && s.fecha && s.invitados && s.ciudad && s.nombre && d.acepta === true
    && ((s.canal === 'correo' && s.correo) || (s.canal === 'whatsapp' && digitos.length >= 7));
  // Un celular colombiano sin indicativo recibe el 57 para que el enlace de WhatsApp funcione.
  s.enlace = digitos.length >= 7 ? 'https://wa.me/' + (/^3\d{9}$/.test(digitos) ? '57' + digitos : digitos) : '';
  return completa ? s : null;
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

    try {
      await env.EMAIL.send({
        from: DE,
        to: PARA,
        // Responder a este correo le escribe a la persona.
        ...(s.correo && { replyTo: s.correo }),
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
          `Correo: ${s.correo || '(no lo dejó)'}`,
          `WhatsApp: ${s.whatsapp || '(no lo dejó)'}`,
          ...(s.enlace ? [`Escribirle por WhatsApp: ${s.enlace}`] : []),
          `Idioma de la página: ${s.idioma}`,
          '',
          'Mensaje:',
          s.mensaje || '(sin mensaje)',
          '',
          // Prueba de la autorización que pide la ley colombiana de datos personales.
          `Autorizó el uso de sus datos el ${new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'long', timeStyle: 'short' })}, según ${url.origin}/politica-de-datos`,
        ].join('\n'),
      });
    } catch (e) {
      // Sin datos personales en el registro.
      console.error('No se envió la solicitud', e.code || e.name);
      return responder(502, { ok: false });
    }
    return responder(200, { ok: true });
  },
  // Lo activa el horario de wrangler.jsonc. Si el envío falla, queda como error en Cloudflare.
  async scheduled(evento, env) {
    const aviso = avisoDeBorrado(evento.scheduledTime);
    if (aviso) await env.EMAIL.send({ from: DE, to: PARA, replyTo: PARA, ...aviso });
  },
};
