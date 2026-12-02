const express = require('express');
const controlador = require('../controllers/reportes');
const requiereToken = require('../middleware/autenticacion');
const { asincrono } = require('../middleware/errores');

const router = express.Router();

router.get('/personas', requiereToken, asincrono(controlador.personas));

module.exports = router;
