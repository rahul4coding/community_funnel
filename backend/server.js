require("dotenv").config();

const createApp = require("./app");
const getConfig = require("./config");
const createUserRepository = require("./repositories/userRepository");
const { createMariaDbPool, ensureUsersTable } = require("./db/mariaDb");

const config = getConfig();

const startServer = async () => {
  if (!config.whatsappGroupLink && !config.whatsappNumber) {
    throw new Error(
      "Set WHATSAPP_GROUP_LINK or WHATSAPP_NUMBER in the environment variables."
    );
  }

  const pool = createMariaDbPool(config.database);
  await ensureUsersTable(pool);

  const app = createApp({
    userRepository: createUserRepository(pool),
    frontendOrigin: config.frontendOrigin,
    rateLimitMax: config.rateLimitMax,
    whatsappGroupLink: config.whatsappGroupLink,
    whatsappNumber: config.whatsappNumber,
    whatsappDefaultText: config.whatsappDefaultText,
    serveFrontend: config.serveFrontend,
  });

  const server = app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });

  const shutdown = async () => {
    await pool.end();
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
