const ErrorApp = require('./errores');

function fallo(campo, mensaje) {
  throw new ErrorApp(400, `Dato inválido: ${campo}`, [{ campo, mensaje }]);
}

function validarCorreo(valor) {
  if (typeof valor !== 'string') fallo('correo', 'Es obligatorio');
  const correo = valor.trim().toLowerCase();
  if (correo.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) fallo('correo', 'Formato de correo inválido');
  return correo;
}

function validarPassword(valor) {
  if (typeof valor !== 'string') fallo('password', 'Es obligatoria');
  if (valor.length < 8 || valor.length > 100) fallo('password', 'Debe tener entre 8 y 100 caracteres');
  if (!/[A-Z]/.test(valor) || !/[a-z]/.test(valor) || !/\d/.test(valor)) {
    fallo('password', 'Debe tener mayúscula, minúscula y número');
  }
  return valor;
}

function validarNombre(valor) {
  if (typeof valor !== 'string' || valor.trim().length === 0) fallo('nombre', 'Es obligatorio');
  if (valor.trim().length > 80) fallo('nombre', 'Máximo 80 caracteres');
  return valor.trim();
}

function validarCodigo(valor) {
  if (!/^\d{6}$/.test(String(valor))) fallo('codigo', 'Debe tener 6 dígitos');
  return String(valor);
}

function validarTexto(valor, campo) {
  if (typeof valor !== 'string' || valor.length === 0 || valor.length > 200) fallo(campo, 'Es obligatorio');
  return valor;
}

module.exports = { validarCorreo, validarPassword, validarNombre, validarCodigo, validarTexto };
