const ErrorApp = require('../errores');
const { telefonos, usuarios } = require('../repositories/repositorio');
const Telefono = require('../models/Telefono');
const { validarId } = require('../validaciones');

async function exigirPersona(usuarioId) {
  if (!(await usuarios.buscar(usuarioId))) throw new ErrorApp(400, 'La persona indicada no existe');
}

async function listar() {
  return telefonos.listar();
}

async function listarDeUsuario(usuarioIdTexto) {
  return telefonos.deUsuario(validarId(usuarioIdTexto, 'usuarioId'));
}

async function crear(datos) {
  const telefono = new Telefono({
    numero: datos.numero,
    tipo: datos.tipo,
    activo: datos.activo === undefined ? true : datos.activo,
    usuarioId: datos.usuarioId
  });
  await exigirPersona(telefono.usuarioId);
  return telefonos.crear(telefono);
}

async function actualizar(idTexto, datos) {
  const id = validarId(idTexto);
  const existente = await telefonos.buscar(id);
  if (!existente) throw new ErrorApp(404, 'Teléfono no encontrado');
  const telefono = new Telefono({
    id,
    numero: datos.numero,
    tipo: datos.tipo,
    activo: datos.activo === undefined ? existente.activo : datos.activo,
    usuarioId: existente.usuarioId
  });
  return telefonos.actualizar(telefono);
}

async function eliminar(idTexto) {
  if (!(await telefonos.borrar(validarId(idTexto)))) throw new ErrorApp(404, 'Teléfono no encontrado');
  return { mensaje: 'Teléfono eliminado' };
}

module.exports = { listar, listarDeUsuario, crear, actualizar, eliminar };
