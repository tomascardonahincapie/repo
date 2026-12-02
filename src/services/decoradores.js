const ErrorApp = require('../errores');

function conReintentos(funcion, intentos = 2, esperaMs = 1500) {
  return async (...argumentos) => {
    let ultimoError;
    for (let i = 1; i <= intentos; i++) {
      try {
        return await funcion(...argumentos);
      } catch (err) {
        ultimoError = err;
        const reintentable = err instanceof ErrorApp && err.estado >= 502;
        if (!reintentable || i === intentos) break;
        await new Promise((resolver) => setTimeout(resolver, esperaMs));
      }
    }
    throw ultimoError;
  };
}

module.exports = { conReintentos };
