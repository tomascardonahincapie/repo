const express = require('express');
const controlador = require('../controllers/auth');
const requiereToken = require('../middleware/autenticacion');
const { asincrono } = require('../middleware/errores');

const router = express.Router();

router.post('/registro', asincrono(controlador.registro));
router.post('/verificar', asincrono(controlador.verificar));
router.post('/reenviar-verificacion', asincrono(controlador.reenviar));
router.post('/login', asincrono(controlador.login));
router.get('/perfil', requiereToken, asincrono(controlador.perfil));
router.post('/oauth/token', asincrono(controlador.canjearCodigo));
router.get('/oauth/resultado', controlador.resultadoOauth);
router.get('/:proveedor(google|facebook)', asincrono(controlador.iniciarOauth));
router.get('/:proveedor(google|facebook)/callback', asincrono(controlador.callbackOauth));

module.exports = router;
