const BaseDatos = require('../config/db');
const Usuario = require('../models/Usuario');
const Telefono = require('../models/Telefono');
const RedSocial = require('../models/RedSocial');
const PerfilSocial = require('../models/PerfilSocial');

const consulta = (texto, valores) => BaseDatos.pool().query(texto, valores);
const T = 'personal_management';

const usuarios = {
  async listar() {
    const r = await consulta(`SELECT * FROM ${T}.usuario WHERE estado = 1 ORDER BY id`);
    return r.rows.map(Usuario.desdeFila);
  },
  async buscar(id) {
    const r = await consulta(`SELECT * FROM ${T}.usuario WHERE id = $1 AND estado = 1`, [id]);
    return r.rows[0] ? Usuario.desdeFila(r.rows[0]) : null;
  },
  async crear(u) {
    const r = await consulta(
      `INSERT INTO ${T}.usuario (nombre, apellido, fecha_nacimiento, ciudad) VALUES ($1, $2, $3, $4) RETURNING *`,
      [u.nombre, u.apellido, u.fechaNacimiento, u.ciudad]
    );
    return Usuario.desdeFila(r.rows[0]);
  },
  async actualizar(u) {
    const r = await consulta(
      `UPDATE ${T}.usuario SET nombre = $1, apellido = $2, fecha_nacimiento = $3, ciudad = $4
       WHERE id = $5 AND estado = 1 RETURNING *`,
      [u.nombre, u.apellido, u.fechaNacimiento, u.ciudad, u.id]
    );
    return r.rows[0] ? Usuario.desdeFila(r.rows[0]) : null;
  },
  async desactivar(id) {
    const r = await consulta(`UPDATE ${T}.usuario SET estado = 0 WHERE id = $1 AND estado = 1`, [id]);
    return r.rowCount === 1;
  }
};

const telefonos = {
  async listar() {
    const r = await consulta(`SELECT * FROM ${T}.telefono ORDER BY id`);
    return r.rows.map(Telefono.desdeFila);
  },
  async deUsuario(usuarioId) {
    const r = await consulta(`SELECT * FROM ${T}.telefono WHERE usuario_id = $1 ORDER BY id`, [usuarioId]);
    return r.rows.map(Telefono.desdeFila);
  },
  async deUsuarios(ids) {
    const r = await consulta(`SELECT * FROM ${T}.telefono WHERE usuario_id = ANY($1::int[]) ORDER BY id`, [ids]);
    return r.rows.map(Telefono.desdeFila);
  },
  async buscar(id) {
    const r = await consulta(`SELECT * FROM ${T}.telefono WHERE id = $1`, [id]);
    return r.rows[0] ? Telefono.desdeFila(r.rows[0]) : null;
  },
  async crear(t) {
    const r = await consulta(
      `INSERT INTO ${T}.telefono (numero, tipo, activo, usuario_id) VALUES ($1, $2, $3, $4) RETURNING *`,
      [t.numero, t.tipo, t.activo, t.usuarioId]
    );
    return Telefono.desdeFila(r.rows[0]);
  },
  async actualizar(t) {
    const r = await consulta(
      `UPDATE ${T}.telefono SET numero = $1, tipo = $2, activo = $3 WHERE id = $4 RETURNING *`,
      [t.numero, t.tipo, t.activo, t.id]
    );
    return r.rows[0] ? Telefono.desdeFila(r.rows[0]) : null;
  },
  async borrar(id) {
    const r = await consulta(`DELETE FROM ${T}.telefono WHERE id = $1`, [id]);
    return r.rowCount === 1;
  }
};

const redes = {
  async listar() {
    const r = await consulta(`SELECT * FROM ${T}.red_social ORDER BY id`);
    return r.rows.map(RedSocial.desdeFila);
  },
  async crear(red) {
    const r = await consulta(`INSERT INTO ${T}.red_social (nombre) VALUES ($1) RETURNING *`, [red.nombre]);
    return RedSocial.desdeFila(r.rows[0]);
  },
  async actualizar(red) {
    const r = await consulta(`UPDATE ${T}.red_social SET nombre = $1 WHERE id = $2 RETURNING *`, [red.nombre, red.id]);
    return r.rows[0] ? RedSocial.desdeFila(r.rows[0]) : null;
  },
  async borrar(id) {
    const r = await consulta(`DELETE FROM ${T}.red_social WHERE id = $1`, [id]);
    return r.rowCount === 1;
  }
};

const consultaPerfiles = `SELECT p.*, r.nombre AS red_nombre FROM ${T}.perfil_social p
  JOIN ${T}.red_social r ON r.id = p.red_social_id`;

const perfiles = {
  async listar() {
    const r = await consulta(`${consultaPerfiles} ORDER BY p.usuario_id, p.red_social_id`);
    return r.rows.map(PerfilSocial.desdeFila);
  },
  async deUsuario(usuarioId) {
    const r = await consulta(`${consultaPerfiles} WHERE p.usuario_id = $1 ORDER BY p.red_social_id`, [usuarioId]);
    return r.rows.map(PerfilSocial.desdeFila);
  },
  async deUsuarios(ids) {
    const r = await consulta(
      `${consultaPerfiles} WHERE p.usuario_id = ANY($1::int[]) ORDER BY p.red_social_id`,
      [ids]
    );
    return r.rows.map(PerfilSocial.desdeFila);
  },
  async crear(p) {
    await consulta(
      `INSERT INTO ${T}.perfil_social (red_social_id, usuario_id, url_perfil) VALUES ($1, $2, $3)`,
      [p.redSocialId, p.usuarioId, p.urlPerfil]
    );
    const r = await consulta(
      `${consultaPerfiles} WHERE p.red_social_id = $1 AND p.usuario_id = $2`,
      [p.redSocialId, p.usuarioId]
    );
    return PerfilSocial.desdeFila(r.rows[0]);
  },
  async actualizar(p) {
    const r = await consulta(
      `UPDATE ${T}.perfil_social SET url_perfil = $1 WHERE red_social_id = $2 AND usuario_id = $3`,
      [p.urlPerfil, p.redSocialId, p.usuarioId]
    );
    if (r.rowCount === 0) return null;
    const fila = await consulta(
      `${consultaPerfiles} WHERE p.red_social_id = $1 AND p.usuario_id = $2`,
      [p.redSocialId, p.usuarioId]
    );
    return PerfilSocial.desdeFila(fila.rows[0]);
  },
  async borrar(redSocialId, usuarioId) {
    const r = await consulta(
      `DELETE FROM ${T}.perfil_social WHERE red_social_id = $1 AND usuario_id = $2`,
      [redSocialId, usuarioId]
    );
    return r.rowCount === 1;
  }
};

module.exports = { usuarios, telefonos, redes, perfiles };
