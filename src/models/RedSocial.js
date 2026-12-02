const { validarId, validarTexto } = require('../validaciones');

class RedSocial {
  #id;
  #nombre;

  constructor({ id = null, nombre }) {
    this.#id = id === null ? null : validarId(id);
    this.nombre = nombre;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = validarTexto(valor, 'nombre', 40); }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre };
  }

  static desdeFila(fila) {
    return new RedSocial({ id: fila.id, nombre: fila.nombre });
  }
}

module.exports = RedSocial;
