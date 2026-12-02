const ErrorApp = require('./errores');

function fallo(campo, mensaje) {
  throw new ErrorApp(400, `Dato inválido: ${campo}`, [{ campo, mensaje }]);
}

function validarId(valor, campo = 'id') {
  if (!/^\d+$/.test(String(valor))) fallo(campo, 'Debe ser un entero positivo');
  const numero = Number(valor);
  if (numero < 1 || numero > 2147483647) fallo(campo, 'Debe ser un entero positivo');
  return numero;
}

function validarTexto(valor, campo, max) {
  if (typeof valor !== 'string' || valor.trim().length === 0) fallo(campo, 'Es obligatorio');
  if (valor.trim().length > max) fallo(campo, `Máximo ${max} caracteres`);
  return valor.trim();
}

function validarFecha(valor, campo = 'fechaNacimiento') {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) fallo(campo, 'Use el formato AAAA-MM-DD');
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  const real = fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
  if (!real) fallo(campo, 'No es una fecha real');
  if (valor > new Date().toISOString().slice(0, 10)) fallo(campo, 'No puede ser una fecha futura');
  return valor;
}

function validarTelefono(valor) {
  if (typeof valor !== 'string' || !/^\+?\d{7,15}$/.test(valor.trim())) {
    fallo('numero', 'Debe tener entre 7 y 15 dígitos (admite + inicial)');
  }
  return valor.trim();
}

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function validarTipo(valor) {
  if (!TIPOS.includes(valor)) fallo('tipo', `Debe ser uno de: ${TIPOS.join(', ')}`);
  return valor;
}

function validarUrl(valor, campo = 'urlPerfil') {
  if (typeof valor !== 'string' || !/^https?:\/\/\S+$/.test(valor.trim())) {
    fallo(campo, 'Debe empezar por http:// o https://');
  }
  if (valor.trim().length > 255) fallo(campo, 'Máximo 255 caracteres');
  return valor.trim();
}

function validarActivo(valor) {
  if (typeof valor !== 'boolean') fallo('activo', 'Debe ser true o false');
  return valor;
}

module.exports = { validarId, validarTexto, validarFecha, validarTelefono, validarTipo, validarUrl, validarActivo };
