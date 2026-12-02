const ErrorApp = require('../errores');
const { redes } = require('../repositories/repositorio');
const RedSocial = require('../models/RedSocial');
const { validarId } = require('../validaciones');

async function listar() {
  return redes.listar();
}

async function crear(datos) {
  return redes.crear(new RedSocial({ nombre: datos.nombre }));
}

async function actualizar(idTexto, datos) {
  const red = new RedSocial({ id: validarId(idTexto), nombre: datos.nombre });
  const actualizada = await redes.actualizar(red);
  if (!actualizada) throw new ErrorApp(404, 'Red social no encontrada');
  return actualizada;
}

async function eliminar(idTexto) {
  if (!(await redes.borrar(validarId(idTexto)))) throw new ErrorApp(404, 'Red social no encontrada');
  return { mensaje: 'Red social eliminada' };
}

module.exports = { listar, crear, actualizar, eliminar };
