const cuentas = require('../services/cuentas');
const ingreso = require('../services/ingreso');
const ErrorApp = require('../errores');

async function registro(req, res) {
  const resultado = await cuentas.registrar(req.body || {});
  res.status(201).json(resultado);
}

async function verificar(req, res) {
  res.json(await cuentas.verificar(req.body || {}));
}

async function reenviar(req, res) {
  res.json(await cuentas.reenviar(req.body || {}));
}

async function login(req, res) {
  res.json(await ingreso.ingresarConCorreo(req.body || {}));
}

async function perfil(req, res) {
  res.json(await cuentas.obtenerPerfil(req.cuenta.id));
}

async function iniciarOauth(req, res) {
  const url = await ingreso.iniciarOauth(req.params.proveedor);
  res.redirect(url);
}

async function callbackOauth(req, res) {
  if (req.query.error) throw new ErrorApp(400, 'El inicio de sesión fue cancelado o rechazado por el proveedor');
  const codigo = await ingreso.finalizarOauth(req.params.proveedor, req.query.code, req.query.state);
  const destino = new URL(process.env.APP_REDIRECT_URL);
  destino.searchParams.set('codigo', codigo);
  res.redirect(destino.toString());
}

async function canjearCodigo(req, res) {
  res.json(await ingreso.canjearCodigo((req.body || {}).codigo));
}

function resultadoOauth(req, res) {
  res.json({ codigo: String(req.query.codigo || ''), mensaje: 'Cambia este código en POST /api/auth/oauth/token' });
}

module.exports = { registro, verificar, reenviar, login, perfil, iniciarOauth, callbackOauth, canjearCodigo, resultadoOauth };
