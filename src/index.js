require('dotenv').config({ quiet: true });

const faltantes = ['JWT_SECRET', 'DATABASE_URL'].filter((nombre) => !process.env[nombre]);
if (faltantes.length > 0) {
  console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
  process.exit(1);
}
const express = require('express');
const cors = require('cors');
const rutas = require('./routes');
const { noEncontrada, manejarErrores } = require('./middleware/errores');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ servicio: 'gestion-de-personal', estado: 'activo' });
});

app.use('/api', rutas);
app.use(noEncontrada);
app.use(manejarErrores);

process.on('unhandledRejection', (err) => console.error('Promesa rechazada:', err));

const puerto = process.env.PORT || process.env.SERVER_PORT || 3000;
app.listen(puerto, () => console.log(`Servicio de gestión de personal en el puerto ${puerto}`));
