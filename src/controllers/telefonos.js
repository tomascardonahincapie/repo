const servicio = require('../services/telefonos');

module.exports = {
  listar: async (req, res) => res.json(await servicio.listar()),
  deUsuario: async (req, res) => res.json(await servicio.listarDeUsuario(req.params.usuarioId)),
  crear: async (req, res) => res.status(201).json(await servicio.crear(req.body || {})),
  actualizar: async (req, res) => res.json(await servicio.actualizar(req.params.id, req.body || {})),
  eliminar: async (req, res) => res.json(await servicio.eliminar(req.params.id))
};
