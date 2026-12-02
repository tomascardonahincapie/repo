function noEncontrada(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
}

function manejarErrores(err, req, res, next) {
  if (err.estado) {
    return res.status(err.estado).json({ error: err.message, detalles: err.detalles || [] });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos', detalles: [] });
  }
  if (err.code === '23503') {
    if (req.method === 'DELETE') {
      return res.status(409).json({ error: 'No se puede eliminar: tiene registros asociados', detalles: [] });
    }
    return res.status(400).json({ error: 'La persona o la red social indicada no existe', detalles: [] });
  }
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

function asincrono(funcion) {
  return async (req, res, next) => {
    try {
      await funcion(req, res, next);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { noEncontrada, manejarErrores, asincrono };
