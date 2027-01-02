// Guarda las solicitudes en la base D1 y borra las viejas.
const CAMPOS = ['recibida', 'canal', 'tipo', 'fecha', 'invitados', 'ciudad', 'nombre', 'correo', 'whatsapp', 'mensaje', 'idioma'];

// Colombia no cambia de hora: siempre UTC-5. Así la fecha se lee directo en el panel de Cloudflare.
export const horaBogota = (ms) => new Date(ms - 5 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');

export async function guardar(db, s) {
  const r = await db.prepare(`INSERT INTO solicitudes (${CAMPOS.join(', ')}) VALUES (${CAMPOS.map(() => '?').join(', ')})`)
    .bind(...CAMPOS.map((c) => (c === 'invitados' ? Number(s[c]) : s[c]))).run();
  return r.meta.last_row_id;
}

export const marcarAvisada = (db, id) => db.prepare('UPDATE solicitudes SET avisada = 1 WHERE id = ?').bind(id).run();

// Cinco minutos de margen para no repetir un correo que se está enviando en ese momento.
export const sinAvisar = async (db, ahora) => (await db.prepare(
  'SELECT * FROM solicitudes WHERE avisada = 0 AND recibida < ? ORDER BY id DESC LIMIT 20',
).bind(horaBogota(ahora - 300e3)).all()).results;

// La política promete 12 meses. Se borra 8 días antes porque D1 conserva copias de recuperación hasta 7 días en el plan gratis.
export const borrarViejas = (db, ahora) => db.prepare("DELETE FROM solicitudes WHERE recibida < datetime(?, '-12 months', '+8 days')")
  .bind(horaBogota(ahora)).run();
