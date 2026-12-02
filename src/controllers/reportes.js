const servicio = require('../services/reportes');

async function personas(req, res) {
  const { buffer, nombreArchivo } = await servicio.generarReporte(req.cuenta, req.token);
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
    'Content-Length': buffer.length
  });
  res.send(buffer);
}

module.exports = { personas };
