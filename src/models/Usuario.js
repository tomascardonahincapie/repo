const { validarId, validarTexto, validarFecha } = require('../validaciones');

class Usuario {
  #id;
  #nombre;
  #apellido;
  #fechaNacimiento;
  #ciudad;

  constructor({ id = null, nombre, apellido, fechaNacimiento, ciudad }) {
    this.#id = id === null ? null : validarId(id);
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = validarTexto(valor, 'nombre', 60); }
  get apellido() { return this.#apellido; }
  set apellido(valor) { this.#apellido = validarTexto(valor, 'apellido', 60); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) { this.#fechaNacimiento = validarFecha(valor); }
  get ciudad() { return this.#ciudad; }
  set ciudad(valor) { this.#ciudad = validarTexto(valor, 'ciudad', 60); }

  get edad() {
    const hoy = new Date();
    const [anio, mes, dia] = this.#fechaNacimiento.split('-').map(Number);
    let edad = hoy.getFullYear() - anio;
    const mesActual = hoy.getMonth() + 1;
    if (mesActual < mes || (mesActual === mes && hoy.getDate() < dia)) edad--;
    return edad;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad
    };
  }

  static desdeFila(fila) {
    return new Usuario({
      id: fila.id,
      nombre: fila.nombre,
      apellido: fila.apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      ciudad: fila.ciudad
    });
  }
}

module.exports = Usuario;
