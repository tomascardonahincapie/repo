const servicio = require('../services/redes');

module.exports = {
  listar: async (req, res) => res.json(await servicio.listar()),
  crear: async (req, res) => res.status(201).json(await servicio.crear(req.body || {})),
  actualizar: async (req, res) => res.json(await servicio.actualizar(req.params.id, req.body || {})),
  eliminar: async (req, res) => res.json(await servicio.eliminar(req.params.id))
};
