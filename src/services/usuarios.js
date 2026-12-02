const ErrorApp = require('../errores');
const { usuarios, telefonos, perfiles } = require('../repositories/repositorio');
const Usuario = require('../models/Usuario');
const { validarId } = require('../validaciones');

async function listar() {
  return usuarios.listar();
}

async function obtener(idTexto) {
  const id = validarId(idTexto);
  const usuario = await usuarios.buscar(id);
  if (!usuario) throw new ErrorApp(404, 'Persona no encontrada');
  const listaTelefonos = await telefonos.deUsuario(id);
  const listaPerfiles = await perfiles.deUsuario(id);
  return { ...usuario.toJSON(), telefonos: listaTelefonos, perfiles: listaPerfiles };
}

async function completo() {
  const lista = await usuarios.listar();
  if (lista.length === 0) return [];
  const ids = lista.map((u) => u.id);
  const todosTelefonos = await telefonos.deUsuarios(ids);
  const todosPerfiles = await perfiles.deUsuarios(ids);
  return lista.map((u) => ({
    ...u.toJSON(),
    telefonos: todosTelefonos.filter((t) => t.usuarioId === u.id),
    perfiles: todosPerfiles.filter((p) => p.usuarioId === u.id)
  }));
}

async function crear(datos) {
  const usuario = new Usuario({
    nombre: datos.nombre,
    apellido: datos.apellido,
    fechaNacimiento: datos.fechaNacimiento,
    ciudad: datos.ciudad
  });
  return usuarios.crear(usuario);
}

async function actualizar(idTexto, datos) {
  const id = validarId(idTexto);
  const usuario = new Usuario({
    id,
    nombre: datos.nombre,
    apellido: datos.apellido,
    fechaNacimiento: datos.fechaNacimiento,
    ciudad: datos.ciudad
  });
  const actualizado = await usuarios.actualizar(usuario);
  if (!actualizado) throw new ErrorApp(404, 'Persona no encontrada');
  return actualizado;
}

async function eliminar(idTexto) {
  const id = validarId(idTexto);
  if (!(await usuarios.desactivar(id))) throw new ErrorApp(404, 'Persona no encontrada');
  return { mensaje: 'Persona eliminada' };
}

module.exports = { listar, obtener, completo, crear, actualizar, eliminar };
