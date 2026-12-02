const { validarId, validarUrl } = require('../validaciones');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #nombreRed;

  constructor({ redSocialId, usuarioId, urlPerfil, nombreRed = null }) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
    this.#nombreRed = nombreRed;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(valor) { this.#redSocialId = validarId(valor, 'redSocialId'); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = validarId(valor, 'usuarioId'); }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) { this.#urlPerfil = validarUrl(valor); }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      urlPerfil: this.#urlPerfil,
      redSocial: this.#nombreRed
    };
  }

  static desdeFila(fila) {
    return new PerfilSocial({
      redSocialId: fila.red_social_id,
      usuarioId: fila.usuario_id,
      urlPerfil: fila.url_perfil,
      nombreRed: fila.red_nombre
    });
  }
}

module.exports = PerfilSocial;
