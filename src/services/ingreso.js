const ErrorApp = require('../errores');
const repo = require('../repositories/cuentas');
const cuentas = require('./cuentas');
const { crearEstrategia } = require('../strategies/fabrica');
const { firmarToken, hashCodigo, tokenAleatorio } = require('./seguridad');
const { validarTexto } = require('../validaciones');

async function ingresarConCorreo(datos) {
  const cuenta = await crearEstrategia('correo').autenticar(datos);
  return { token: firmarToken(cuenta), cuenta: cuenta.publico() };
}

async function iniciarOauth(proveedor) {
  const state = tokenAleatorio();
  await repo.guardarState(state, 10);
  return crearEstrategia(proveedor).urlAutorizacion(state);
}

async function finalizarOauth(proveedor, code, state) {
  if (typeof code !== 'string' || typeof state !== 'string' || !code || !state) {
    throw new ErrorApp(400, 'Faltan el código o el state del proveedor');
  }
  if (!(await repo.consumirState(state))) throw new ErrorApp(400, 'El state es inválido o venció');
  const perfil = await crearEstrategia(proveedor).autenticar({ code });
  const cuenta = await cuentas.vincularOauth(perfil);
  const codigo = tokenAleatorio();
  await repo.guardarCodigoOauth(hashCodigo(codigo), cuenta.id, 5);
  return codigo;
}

async function canjearCodigo(codigo) {
  validarTexto(codigo, 'codigo');
  const cuentaId = await repo.consumirCodigoOauth(hashCodigo(codigo));
  if (!cuentaId) throw new ErrorApp(401, 'Código inválido, ya usado o vencido');
  const cuenta = await repo.buscarPorId(cuentaId);
  return { token: firmarToken(cuenta), cuenta: cuenta.publico() };
}

module.exports = { ingresarConCorreo, iniciarOauth, finalizarOauth, canjearCodigo };
