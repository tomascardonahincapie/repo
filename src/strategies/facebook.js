const ErrorApp = require('../errores');

class EstrategiaFacebook {
  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: process.env.FACEBOOK_APP_ID,
      redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
      response_type: 'code',
      scope: 'email,public_profile',
      state
    });
    return `https://www.facebook.com/v19.0/dialog/oauth?${parametros}`;
  }

  async autenticar({ code }) {
    try {
      const parametros = new URLSearchParams({
        client_id: process.env.FACEBOOK_APP_ID,
        client_secret: process.env.FACEBOOK_APP_SECRET,
        redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
        code
      });
      const respuestaToken = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?${parametros}`);
      if (!respuestaToken.ok) throw new ErrorApp(401, 'Facebook rechazó el código de autorización');
      const { access_token } = await respuestaToken.json();

      const respuestaPerfil = await fetch(
        `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(access_token)}`
      );
      if (!respuestaPerfil.ok) throw new ErrorApp(502, 'No se pudo obtener el perfil de Facebook');
      const datos = await respuestaPerfil.json();

      if (!datos.email) throw new ErrorApp(400, 'Facebook no entregó un correo para esta cuenta');
      return { proveedor: 'facebook', id: String(datos.id), correo: datos.email, nombre: datos.name };
    } catch (err) {
      if (err instanceof ErrorApp) throw err;
      console.error('Error con Facebook:', err.message);
      throw new ErrorApp(502, 'No se pudo conectar con Facebook');
    }
  }
}

module.exports = EstrategiaFacebook;
