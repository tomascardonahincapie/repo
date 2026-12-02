const ErrorApp = require('../errores');

class EstrategiaGoogle {
  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      response_type: 'code',
      scope: 'openid email profile',
      state
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${parametros}`;
  }

  async autenticar({ code }) {
    try {
      const respuestaToken = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: process.env.GOOGLE_REDIRECT_URI,
          grant_type: 'authorization_code'
        })
      });
      if (!respuestaToken.ok) throw new ErrorApp(401, 'Google rechazó el código de autorización');
      const { access_token } = await respuestaToken.json();

      const respuestaPerfil = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` }
      });
      if (!respuestaPerfil.ok) throw new ErrorApp(502, 'No se pudo obtener el perfil de Google');
      const datos = await respuestaPerfil.json();

      if (!datos.email || datos.email_verified === false) {
        throw new ErrorApp(400, 'Google no entregó un correo verificado');
      }
      return { proveedor: 'google', id: String(datos.sub), correo: datos.email, nombre: datos.name };
    } catch (err) {
      if (err instanceof ErrorApp) throw err;
      console.error('Error con Google:', err.message);
      throw new ErrorApp(502, 'No se pudo conectar con Google');
    }
  }
}

module.exports = EstrategiaGoogle;
