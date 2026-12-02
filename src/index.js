require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
require('./services/correo');
const rutas = require('./routes/auth');
const { noEncontrada, manejarErrores } = require('./middleware/errores');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ servicio: 'autenticacion', estado: 'activo' });
});

app.use('/api/auth', rutas);
app.use(noEncontrada);
app.use(manejarErrores);

process.on('unhandledRejection', (err) => console.error('Promesa rechazada:', err));

const puerto = process.env.PORT || process.env.SERVER_PORT || 3001;
app.listen(puerto, () => console.log(`Servicio de autenticación en el puerto ${puerto}`));
