const ErrorApp = require('../errores');
const { conReintentos } = require('./decoradores');

async function pedirPersonas(token) {
  if (!process.env.GESTION_URL) {
    console.error('Falta la variable GESTION_URL');
    throw new ErrorApp(500, 'Error interno del servidor');
  }
  const url = new URL('/api/usuarios/completo', process.env.GESTION_URL);
  let respuesta;
  try {
    respuesta = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(Number(process.env.GESTION_TIMEOUT_MS) || 60000)
    });
  } catch (err) {
    console.error('No se pudo consultar gestión de personal:', err.message);
    throw new ErrorApp(503, 'El servicio de gestión de personal no responde');
  }
  if (respuesta.status === 401) throw new ErrorApp(401, 'Token inválido o vencido');
  if (!respuesta.ok) throw new ErrorApp(502, 'El servicio de gestión de personal respondió con un error');
  let personas;
  try {
    personas = await respuesta.json();
  } catch (err) {
    throw new ErrorApp(502, 'Respuesta inválida del servicio de gestión de personal');
  }
  if (!Array.isArray(personas)) throw new ErrorApp(502, 'Respuesta inválida del servicio de gestión de personal');
  return personas;
}

const obtenerPersonas = conReintentos(pedirPersonas, 2, 1500);

module.exports = { obtenerPersonas };
