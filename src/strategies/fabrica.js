const ErrorApp = require('../errores');
const EstrategiaCorreo = require('./correo');
const EstrategiaGoogle = require('./google');
const EstrategiaFacebook = require('./facebook');

function crearEstrategia(metodo) {
  switch (metodo) {
    case 'correo': return new EstrategiaCorreo();
    case 'google': return new EstrategiaGoogle();
    case 'facebook': return new EstrategiaFacebook();
    default: throw new ErrorApp(400, 'Método de ingreso no soportado');
  }
}

module.exports = { crearEstrategia };
