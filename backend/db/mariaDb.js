const mariadb = require("mariadb");

const createMariaDbPool = (databaseConfig) =>
  mariadb.createPool({
    host: databaseConfig.host,
    port: databaseConfig.port,
    user: databaseConfig.user,
    password: databaseConfig.password,
    database: databaseConfig.database,
    connectionLimit: databaseConfig.connectionLimit,
    multipleStatements: false,
    bigIntAsNumber: true,
  });

const ensureUsersTable = async (pool) => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(80) NOT NULL,
      phone VARCHAR(15) NOT NULL,
      email VARCHAR(120) NOT NULL DEFAULT '',
      experience VARCHAR(40) NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_users_phone (phone)
    )
  `);
};

module.exports = {
  createMariaDbPool,
  ensureUsersTable,
};
