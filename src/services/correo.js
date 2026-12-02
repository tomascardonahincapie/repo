const emailjs = require('@emailjs/nodejs');
const eventos = require('../eventos');

async function enviarVerificacion({ correo, nombre, codigo }) {
  try {
    await emailjs.send(
      process.env.EMAILJS_SERVICE_ID,
      process.env.EMAILJS_TEMPLATE_ID,
      { to_email: correo, nombre, codigo },
      { publicKey: process.env.EMAILJS_PUBLIC_KEY, privateKey: process.env.EMAILJS_PRIVATE_KEY }
    );
  } catch (err) {
    console.error('Error enviando el correo:', err && (err.text || err.message));
    throw new Error('No se pudo enviar el correo');
  }
}

eventos.suscribir('verificacion_solicitada', enviarVerificacion);

module.exports = { enviarVerificacion };
