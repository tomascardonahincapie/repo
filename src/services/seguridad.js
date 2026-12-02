const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const ErrorApp = require('../errores');

function scrypt(password, sal) {
  return new Promise((resolver, rechazar) => {
    crypto.scrypt(password, sal, 64, (err, clave) => (err ? rechazar(err) : resolver(clave)));
  });
}

async function hashPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const clave = await scrypt(password, sal);
  return `${sal}:${clave.toString('hex')}`;
}

async function compararPassword(password, guardado) {
  const [sal, hash] = guardado.split(':');
  const clave = await scrypt(password, sal);
  const esperado = Buffer.from(hash, 'hex');
  return clave.length === esperado.length && crypto.timingSafeEqual(clave, esperado);
}

function hashCodigo(codigo) {
  return crypto.createHash('sha256').update(String(codigo)).digest('hex');
}

function codigoNumerico() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

function tokenAleatorio() {
  return crypto.randomBytes(32).toString('hex');
}

function firmarToken(cuenta) {
  return jwt.sign({ id: cuenta.id, correo: cuenta.correo }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES || '1h'
  });
}

function verificarToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    throw new ErrorApp(401, 'Token inválido o vencido');
  }
}

module.exports = { hashPassword, compararPassword, hashCodigo, codigoNumerico, tokenAleatorio, firmarToken, verificarToken };
