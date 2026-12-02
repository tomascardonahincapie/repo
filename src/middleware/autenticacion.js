const ErrorApp = require('../errores');
const { verificarToken } = require('../services/seguridad');

function requiereToken(req, res, next) {
  try {
    const encabezado = req.headers.authorization || '';
    const [tipo, token] = encabezado.split(' ');
    if (tipo !== 'Bearer' || !token) throw new ErrorApp(401, 'Falta el token de sesión');
    const datos = verificarToken(token);
    req.cuenta = { id: datos.id, correo: datos.correo };
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requiereToken;
