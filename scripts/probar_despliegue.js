const fs = require('fs');
const path = require('path');

const [authUrl, gestionUrl, reportesUrl, correo, password] = process.argv.slice(2);

if (!reportesUrl || !correo || !password) {
  console.log('Uso: node scripts/probar_despliegue.js URL_AUTENTICACION URL_GESTION URL_REPORTES correo password');
  process.exit(1);
}

const base = (url) => url.replace(/\/+$/, '');
const resultados = [];

async function llamar(servicio, metodo, ruta, cuerpo, token) {
  const respuesta = await fetch(base(servicio) + ruta, {
    method: metodo,
    headers: {
      ...(cuerpo ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(120000)
  });
  return respuesta;
}

async function paso(nombre, esperado, funcion) {
  let estado = 'sin respuesta';
  let datos = null;
  try {
    const respuesta = await funcion();
    estado = respuesta.status;
    const tipo = respuesta.headers.get('content-type') || '';
    if (tipo.includes('application/json')) datos = await respuesta.json();
    else if (tipo.includes('application/pdf')) datos = Buffer.from(await respuesta.arrayBuffer());
  } catch (err) {
    estado = `error: ${err.message}`;
  }
  const ok = estado === esperado;
  resultados.push(ok);
  console.log(`${ok ? 'OK    ' : 'FALLÓ '} ${nombre} -> ${estado} (esperado ${esperado})`);
  return datos;
}

async function main() {
  console.log('Despertando los servicios (en Render gratis puede tardar cerca de un minuto)...');
  await paso('Autenticación activa', 200, () => llamar(authUrl, 'GET', '/'));
  await paso('Gestión activa', 200, () => llamar(gestionUrl, 'GET', '/'));
  await paso('Reportes activo', 200, () => llamar(reportesUrl, 'GET', '/'));

  await paso('Login con clave errada', 401, () => llamar(authUrl, 'POST', '/api/auth/login', { correo, password: 'Incorrecta123' }));
  const sesion = await paso('Login correcto', 200, () => llamar(authUrl, 'POST', '/api/auth/login', { correo, password }));
  const token = sesion && sesion.token;
  if (!token) {
    console.log('No se obtuvo token: revise que la cuenta esté registrada y verificada.');
    process.exit(1);
  }

  await paso('Perfil con token', 200, () => llamar(authUrl, 'GET', '/api/auth/perfil', null, token));
  await paso('Perfil sin token', 401, () => llamar(authUrl, 'GET', '/api/auth/perfil'));
  await paso('Gestión sin token', 401, () => llamar(gestionUrl, 'GET', '/api/usuarios'));
  await paso('Listar personas', 200, () => llamar(gestionUrl, 'GET', '/api/usuarios', null, token));
  await paso('Persona con datos inválidos', 400, () =>
    llamar(gestionUrl, 'POST', '/api/usuarios', { nombre: '', apellido: 'X', fechaNacimiento: '2999-01-01', ciudad: 'X' }, token));

  const persona = await paso('Crear persona', 201, () =>
    llamar(gestionUrl, 'POST', '/api/usuarios', { nombre: 'Prueba', apellido: 'Despliegue', fechaNacimiento: '1999-09-09', ciudad: 'Medellín' }, token));
  if (persona) {
    const telefono = await paso('Crear teléfono', 201, () =>
      llamar(gestionUrl, 'POST', '/api/telefonos', { numero: '3001234567', tipo: 'Celular', usuarioId: persona.id }, token));
    await paso('Detalle de la persona', 200, () => llamar(gestionUrl, 'GET', `/api/usuarios/${persona.id}`, null, token));
    if (telefono) await paso('Borrar teléfono', 200, () => llamar(gestionUrl, 'DELETE', `/api/telefonos/${telefono.id}`, null, token));
    await paso('Borrar persona', 200, () => llamar(gestionUrl, 'DELETE', `/api/usuarios/${persona.id}`, null, token));
  }

  await paso('Reporte sin token', 401, () => llamar(reportesUrl, 'GET', '/api/reportes/personas'));
  const pdf = await paso('Reporte PDF', 200, () => llamar(reportesUrl, 'GET', '/api/reportes/personas', null, token));
  if (Buffer.isBuffer(pdf)) {
    const destino = path.join(__dirname, '..', 'docs', 'reporte_ejemplo.pdf');
    fs.writeFileSync(destino, pdf);
    console.log(`PDF guardado en ${destino}`);
  }

  const fallos = resultados.filter((ok) => !ok).length;
  console.log(fallos === 0 ? '\nTodo correcto.' : `\n${fallos} prueba(s) fallaron.`);
  process.exit(fallos === 0 ? 0 : 1);
}

main();
