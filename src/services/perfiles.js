const ErrorApp = require('../errores');
const { perfiles } = require('../repositories/repositorio');
const PerfilSocial = require('../models/PerfilSocial');
const { validarId } = require('../validaciones');

async function listar() {
  return perfiles.listar();
}

async function listarDeUsuario(usuarioIdTexto) {
  return perfiles.deUsuario(validarId(usuarioIdTexto, 'usuarioId'));
}

async function crear(datos) {
  const perfil = new PerfilSocial({
    redSocialId: datos.redSocialId,
    usuarioId: datos.usuarioId,
    urlPerfil: datos.urlPerfil
  });
  return perfiles.crear(perfil);
}

async function actualizar(redTexto, usuarioTexto, datos) {
  const perfil = new PerfilSocial({
    redSocialId: validarId(redTexto, 'redSocialId'),
    usuarioId: validarId(usuarioTexto, 'usuarioId'),
    urlPerfil: datos.urlPerfil
  });
  const actualizado = await perfiles.actualizar(perfil);
  if (!actualizado) throw new ErrorApp(404, 'Perfil social no encontrado');
  return actualizado;
}

async function eliminar(redTexto, usuarioTexto) {
  const redId = validarId(redTexto, 'redSocialId');
  const usuarioId = validarId(usuarioTexto, 'usuarioId');
  if (!(await perfiles.borrar(redId, usuarioId))) throw new ErrorApp(404, 'Perfil social no encontrado');
  return { mensaje: 'Perfil social eliminado' };
}

module.exports = { listar, listarDeUsuario, crear, actualizar, eliminar };
