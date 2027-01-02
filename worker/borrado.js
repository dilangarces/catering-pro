// Aviso mensual para borrar las solicitudes que no terminaron en un evento.
// La política de datos promete borrarlas a más tardar 12 meses después del último contacto.
const INICIO = Date.UTC(2027, 0, 1); // vigencia de la política

// El día 15 avisa de lo que cumple 12 meses durante el mes siguiente, para que haya tiempo de borrarlo.
export function avisoDeBorrado(cuando) {
  const a = new Date(cuando);
  const limite = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 1));
  const hasta = new Date(Date.UTC(limite.getUTCFullYear() - 1, limite.getUTCMonth() + 1, 0));
  if (hasta.getTime() < INICIO) return null;
  const dia = (d) => d.toLocaleDateString('es-CO', { timeZone: 'UTC', dateStyle: 'long' });
  return {
    subject: `Borrar solicitudes sin evento antes del ${dia(limite)}`,
    text: [
      `Antes del ${dia(limite)} hay que borrar los datos de quienes pidieron una propuesta, no hicieron el evento y tuvieron su último contacto el ${dia(hasta)} o antes.`,
      '',
      'La base del sitio se borra sola. Las copias del correo y de WhatsApp hay que borrarlas a mano:',
      '',
      '1. En este correo, busquen los mensajes con asunto «Solicitud:» recibidos hasta esa fecha.',
      '2. Dejen los de clientes que contrataron y los de quienes escribieron después.',
      '3. Borren los demás, también sus propuestas y respuestas, y vacíen la papelera.',
      '4. Borren esos chats y contactos en WhatsApp.',
      '5. Borren esos datos de hojas de cálculo u otros archivos.',
      '6. Respondan a este correo con la fecha y cuántos borraron, sin nombres. Sirve como constancia.',
      '',
      'Este aviso llega el día 15 de cada mes. El plazo está en https://cateringpro.co/politica-de-datos',
    ].join('\n'),
  };
}
