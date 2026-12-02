const jwt = require('jsonwebtoken');
const ErrorApp = require('../errores');

function requiereToken(req, res, next) {
  try {
    const encabezado = req.headers.authorization || '';
    const [tipo, token] = encabezado.split(' ');
    if (tipo !== 'Bearer' || !token) throw new ErrorApp(401, 'Falta el token de sesión');
    try {
      const datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
      req.cuenta = { id: datos.id, correo: datos.correo };
      req.token = token;
    } catch (err) {
      throw new ErrorApp(401, 'Token inválido o vencido');
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requiereToken;
