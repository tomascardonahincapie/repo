require('dotenv').config({ quiet: true });

const faltantes = ['JWT_SECRET', 'GESTION_URL'].filter((nombre) => !process.env[nombre]);
if (faltantes.length > 0) {
  console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
  process.exit(1);
}
const express = require('express');
const cors = require('cors');
const rutas = require('./routes/reportes');
const { noEncontrada, manejarErrores } = require('./middleware/errores');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*', exposedHeaders: ['Content-Disposition'] }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ servicio: 'reportes', estado: 'activo' });
});

app.use('/api/reportes', rutas);
app.use(noEncontrada);
app.use(manejarErrores);

process.on('unhandledRejection', (err) => console.error('Promesa rechazada:', err));

const puerto = process.env.PORT || process.env.SERVER_PORT || 3002;
app.listen(puerto, () => console.log(`Servicio de reportes en el puerto ${puerto}`));
