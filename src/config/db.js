const { Pool, types } = require('pg');

types.setTypeParser(1082, (valor) => valor);

class BaseDatos {
  static #pool = null;

  static pool() {
    if (!BaseDatos.#pool) {
      BaseDatos.#pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
        max: 5
      });
      BaseDatos.#pool.on('error', (err) => console.error('Error en el pool:', err.message));
    }
    return BaseDatos.#pool;
  }
}

module.exports = BaseDatos;
