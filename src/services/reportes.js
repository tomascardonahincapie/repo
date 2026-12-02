const { obtenerPersonas } = require('./gestion');
const { construirPdf } = require('./pdf');

async function generarReporte(cuenta, token) {
  const personas = await obtenerPersonas(token);
  const ahora = new Date();
  const zona = { timeZone: 'America/Bogota' };
  const buffer = await construirPdf({
    personas,
    correo: cuenta.correo,
    fechaTexto: ahora.toLocaleString('es-CO', zona)
  });
  const fecha = ahora.toLocaleDateString('en-CA', zona);
  return { buffer, nombreArchivo: `reporte_personas_${fecha}.pdf` };
}

module.exports = { generarReporte };
