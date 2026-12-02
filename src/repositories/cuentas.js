const BaseDatos = require('../config/db');
const Cuenta = require('../models/Cuenta');

const consulta = (texto, valores) => BaseDatos.pool().query(texto, valores);

async function buscarPorCorreo(correo) {
  const r = await consulta('SELECT * FROM authentication.cuenta WHERE correo = $1', [correo]);
  return r.rows[0] ? Cuenta.desdeFila(r.rows[0]) : null;
}

async function buscarPorId(id) {
  const r = await consulta('SELECT * FROM authentication.cuenta WHERE id = $1', [id]);
  return r.rows[0] ? Cuenta.desdeFila(r.rows[0]) : null;
}

async function crear({ correo, nombre, passwordHash, verificada }) {
  const r = await consulta(
    'INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada) VALUES ($1, $2, $3, $4) RETURNING *',
    [correo, nombre, passwordHash, verificada]
  );
  return Cuenta.desdeFila(r.rows[0]);
}

async function marcarVerificada(id) {
  await consulta('UPDATE authentication.cuenta SET verificada = TRUE WHERE id = $1', [id]);
}

async function anularPasswordYVerificar(id) {
  await consulta('UPDATE authentication.cuenta SET password_hash = NULL, verificada = TRUE WHERE id = $1', [id]);
  await consulta('DELETE FROM authentication.verificacion WHERE cuenta_id = $1', [id]);
}

async function buscarIdentidad(proveedor, proveedorId) {
  const r = await consulta(
    'SELECT cuenta_id FROM authentication.identidad WHERE proveedor = $1 AND proveedor_id = $2',
    [proveedor, proveedorId]
  );
  return r.rows[0] ? r.rows[0].cuenta_id : null;
}

async function crearIdentidad(cuentaId, proveedor, proveedorId) {
  await consulta(
    'INSERT INTO authentication.identidad (cuenta_id, proveedor, proveedor_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
    [cuentaId, proveedor, proveedorId]
  );
}

async function guardarVerificacion(cuentaId, codigoHash, minutos) {
  await consulta(
    `INSERT INTO authentication.verificacion (cuenta_id, codigo_hash, vence, intentos)
     VALUES ($1, $2, NOW() + make_interval(mins => $3), 0)
     ON CONFLICT (cuenta_id) DO UPDATE SET codigo_hash = $2, vence = NOW() + make_interval(mins => $3), intentos = 0`,
    [cuentaId, codigoHash, minutos]
  );
}

async function obtenerVerificacion(cuentaId) {
  const r = await consulta(
    'SELECT codigo_hash, intentos, vence < NOW() AS vencido FROM authentication.verificacion WHERE cuenta_id = $1',
    [cuentaId]
  );
  return r.rows[0] || null;
}

async function sumarIntento(cuentaId) {
  await consulta('UPDATE authentication.verificacion SET intentos = intentos + 1 WHERE cuenta_id = $1', [cuentaId]);
}

async function borrarVerificacion(cuentaId) {
  await consulta('DELETE FROM authentication.verificacion WHERE cuenta_id = $1', [cuentaId]);
}

async function guardarState(state, minutos) {
  await consulta('DELETE FROM authentication.oauth_state WHERE vence < NOW()');
  await consulta(
    'INSERT INTO authentication.oauth_state (state, vence) VALUES ($1, NOW() + make_interval(mins => $2))',
    [state, minutos]
  );
}

async function consumirState(state) {
  const r = await consulta(
    'DELETE FROM authentication.oauth_state WHERE state = $1 AND vence > NOW() RETURNING state',
    [state]
  );
  return r.rowCount === 1;
}

async function guardarCodigoOauth(codigoHash, cuentaId, minutos) {
  await consulta('DELETE FROM authentication.codigo_oauth WHERE vence < NOW()');
  await consulta(
    'INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, vence) VALUES ($1, $2, NOW() + make_interval(mins => $3))',
    [codigoHash, cuentaId, minutos]
  );
}

async function consumirCodigoOauth(codigoHash) {
  const r = await consulta(
    `UPDATE authentication.codigo_oauth SET usado = TRUE
     WHERE codigo_hash = $1 AND usado = FALSE AND vence > NOW() RETURNING cuenta_id`,
    [codigoHash]
  );
  return r.rows[0] ? r.rows[0].cuenta_id : null;
}

module.exports = {
  buscarPorCorreo, buscarPorId, crear, marcarVerificada, anularPasswordYVerificar,
  buscarIdentidad, crearIdentidad, guardarVerificacion, obtenerVerificacion, sumarIntento,
  borrarVerificacion, guardarState, consumirState, guardarCodigoOauth, consumirCodigoOauth
};
