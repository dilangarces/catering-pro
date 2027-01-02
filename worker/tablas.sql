-- Base «catering-pro-solicitudes» en Cloudflare D1.
-- Este repositorio es público: aquí solo va la estructura, nunca datos de clientes.
CREATE TABLE IF NOT EXISTS solicitudes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recibida TEXT NOT NULL,                    -- hora de Bogotá; también es la fecha en que autorizó el uso de sus datos
  canal TEXT NOT NULL,                       -- correo o whatsapp
  tipo TEXT NOT NULL,
  fecha TEXT NOT NULL,                       -- fecha del evento
  invitados INTEGER NOT NULL,
  ciudad TEXT NOT NULL,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  mensaje TEXT NOT NULL DEFAULT '',
  idioma TEXT NOT NULL,
  avisada INTEGER NOT NULL DEFAULT 0         -- 1 cuando ya salió el correo a propuestas@cateringpro.co
);
CREATE INDEX IF NOT EXISTS solicitudes_recibida ON solicitudes (recibida);
