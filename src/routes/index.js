const express = require('express');
const requiereToken = require('../middleware/autenticacion');
const { asincrono: a } = require('../middleware/errores');
const usuarios = require('../controllers/usuarios');
const telefonos = require('../controllers/telefonos');
const redes = require('../controllers/redes');
const perfiles = require('../controllers/perfiles');

const router = express.Router();

router.use(requiereToken);

router.get('/usuarios', a(usuarios.listar));
router.get('/usuarios/completo', a(usuarios.completo));
router.get('/usuarios/:id', a(usuarios.obtener));
router.post('/usuarios', a(usuarios.crear));
router.put('/usuarios/:id', a(usuarios.actualizar));
router.delete('/usuarios/:id', a(usuarios.eliminar));

router.get('/telefonos', a(telefonos.listar));
router.get('/telefonos/usuario/:usuarioId', a(telefonos.deUsuario));
router.post('/telefonos', a(telefonos.crear));
router.put('/telefonos/:id', a(telefonos.actualizar));
router.delete('/telefonos/:id', a(telefonos.eliminar));

router.get('/redes-sociales', a(redes.listar));
router.post('/redes-sociales', a(redes.crear));
router.put('/redes-sociales/:id', a(redes.actualizar));
router.delete('/redes-sociales/:id', a(redes.eliminar));

router.get('/perfiles-sociales', a(perfiles.listar));
router.get('/perfiles-sociales/usuario/:usuarioId', a(perfiles.deUsuario));
router.post('/perfiles-sociales', a(perfiles.crear));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', a(perfiles.actualizar));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', a(perfiles.eliminar));

module.exports = router;
