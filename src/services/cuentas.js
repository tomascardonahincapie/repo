const ErrorApp = require('../errores');
const repo = require('../repositories/cuentas');
const Cuenta = require('../models/Cuenta');
const eventos = require('../eventos');
const { hashPassword, hashCodigo, codigoNumerico } = require('./seguridad');
const { validarCorreo, validarPassword, validarCodigo } = require('../validaciones');

const MAX_INTENTOS = 5;

async function solicitarVerificacion(cuenta) {
  const codigo = codigoNumerico();
  await repo.guardarVerificacion(cuenta.id, hashCodigo(codigo), 15);
  const resultados = await eventos.notificar('verificacion_solicitada', {
    correo: cuenta.correo,
    nombre: cuenta.nombre,
    codigo
  });
  return resultados.every((r) => r.status === 'fulfilled');
}

async function registrar(datos) {
  const nueva = new Cuenta({ correo: datos.correo, nombre: datos.nombre });
  validarPassword(datos.password);
  if (await repo.buscarPorCorreo(nueva.correo)) throw new ErrorApp(409, 'El correo ya está registrado');
  const passwordHash = await hashPassword(datos.password);
  const cuenta = await repo.crear({
    correo: nueva.correo,
    nombre: nueva.nombre,
    passwordHash,
    verificada: false
  });
  const correoEnviado = await solicitarVerificacion(cuenta);
  return {
    cuenta: cuenta.publico(),
    correoEnviado,
    mensaje: correoEnviado
      ? 'Cuenta creada. Revisa tu correo para verificarla'
      : 'Cuenta creada, pero no se pudo enviar el correo. Pide el reenvío de la verificación'
  };
}

async function verificar(datos) {
  const correo = validarCorreo(datos.correo);
  const codigo = validarCodigo(datos.codigo);
  const invalido = new ErrorApp(400, 'Código inválido, ya usado o vencido');
  const cuenta = await repo.buscarPorCorreo(correo);
  if (!cuenta) throw invalido;
  const verificacion = await repo.obtenerVerificacion(cuenta.id);
  if (!verificacion || verificacion.vencido || verificacion.intentos >= MAX_INTENTOS) throw invalido;
  if (verificacion.codigo_hash !== hashCodigo(codigo)) {
    await repo.sumarIntento(cuenta.id);
    throw invalido;
  }
  await repo.marcarVerificada(cuenta.id);
  await repo.borrarVerificacion(cuenta.id);
  return { mensaje: 'Cuenta verificada. Ya puedes iniciar sesión' };
}

async function reenviar(datos) {
  const correo = validarCorreo(datos.correo);
  const cuenta = await repo.buscarPorCorreo(correo);
  if (cuenta && !cuenta.verificada) await solicitarVerificacion(cuenta);
  return { mensaje: 'Si la cuenta existe y está pendiente, se envió un nuevo código' };
}

async function vincularOauth(perfil) {
  const cuentaId = await repo.buscarIdentidad(perfil.proveedor, perfil.id);
  if (cuentaId) return repo.buscarPorId(cuentaId);

  const correo = validarCorreo(perfil.correo);
  let cuenta = await repo.buscarPorCorreo(correo);
  if (cuenta && !cuenta.verificada) await repo.anularPasswordYVerificar(cuenta.id);
  if (!cuenta) {
    const nombre = (perfil.nombre || correo).slice(0, 80);
    cuenta = await repo.crear({ correo, nombre, passwordHash: null, verificada: true });
  }
  await repo.crearIdentidad(cuenta.id, perfil.proveedor, perfil.id);
  return repo.buscarPorId(cuenta.id);
}

async function obtenerPerfil(id) {
  const cuenta = await repo.buscarPorId(id);
  if (!cuenta) throw new ErrorApp(404, 'Cuenta no encontrada');
  return cuenta.publico();
}

module.exports = { registrar, verificar, reenviar, vincularOauth, obtenerPerfil };
