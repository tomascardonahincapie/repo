class Eventos {
  #suscriptores = new Map();

  suscribir(evento, funcion) {
    const lista = this.#suscriptores.get(evento) || [];
    lista.push(funcion);
    this.#suscriptores.set(evento, lista);
  }

  async notificar(evento, datos) {
    const lista = this.#suscriptores.get(evento) || [];
    return Promise.allSettled(lista.map((funcion) => funcion(datos)));
  }
}

module.exports = new Eventos();
