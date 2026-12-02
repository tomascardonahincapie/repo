const { validarCorreo, validarNombre } = require('../validaciones');

class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #verificada;

  constructor({ id = null, correo, nombre, passwordHash = null, verificada = false }) {
    this.#id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.#passwordHash = passwordHash;
    this.#verificada = verificada;
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = validarCorreo(valor); }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = validarNombre(valor); }
  get passwordHash() { return this.#passwordHash; }
  get verificada() { return this.#verificada; }

  publico() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }

  static desdeFila(fila) {
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      verificada: fila.verificada
    });
  }
}

module.exports = Cuenta;
