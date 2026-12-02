const ErrorApp = require('../errores');
const repo = require('../repositories/cuentas');
const { compararPassword } = require('../services/seguridad');
const { validarCorreo, validarTexto } = require('../validaciones');

class EstrategiaCorreo {
  async autenticar({ correo, password }) {
    const correoLimpio = validarCorreo(correo);
    validarTexto(password, 'password');
    const cuenta = await repo.buscarPorCorreo(correoLimpio);
    const valida = cuenta && cuenta.passwordHash && (await compararPassword(password, cuenta.passwordHash));
    if (!valida) throw new ErrorApp(401, 'Correo o contraseña incorrectos');
    if (!cuenta.verificada) throw new ErrorApp(403, 'La cuenta no está verificada');
    return cuenta;
  }
}

module.exports = EstrategiaCorreo;
