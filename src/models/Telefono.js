const { validarId, validarTelefono, validarTipo, validarActivo } = require('../validaciones');

class Telefono {
  #id;
  #numero;
  #tipo;
  #activo;
  #usuarioId;

  constructor({ id = null, numero, tipo, activo = true, usuarioId }) {
    this.#id = id === null ? null : validarId(id);
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
    this.usuarioId = usuarioId;
  }

  get id() { return this.#id; }
  get numero() { return this.#numero; }
  set numero(valor) { this.#numero = validarTelefono(valor); }
  get tipo() { return this.#tipo; }
  set tipo(valor) { this.#tipo = validarTipo(valor); }
  get activo() { return this.#activo; }
  set activo(valor) { this.#activo = validarActivo(valor); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = validarId(valor, 'usuarioId'); }

  toJSON() {
    return { id: this.#id, numero: this.#numero, tipo: this.#tipo, activo: this.#activo, usuarioId: this.#usuarioId };
  }

  static desdeFila(fila) {
    return new Telefono({
      id: fila.id,
      numero: fila.numero,
      tipo: fila.tipo,
      activo: fila.activo,
      usuarioId: fila.usuario_id
    });
  }
}

module.exports = Telefono;
