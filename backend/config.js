const getConfig = (env = process.env) => ({
  port: Number(env.PORT) || 5000,
  frontendOrigin: env.FRONTEND_ORIGIN || "*",
  rateLimitMax: Number(env.RATE_LIMIT_MAX) || 20,
  serveFrontend: env.SERVE_FRONTEND === "true",
  whatsappGroupLink: env.WHATSAPP_GROUP_LINK || "",
  whatsappNumber: env.WHATSAPP_NUMBER || "",
  whatsappDefaultText:
    env.WHATSAPP_DEFAULT_TEXT ||
    "Hi Rahul, I just joined your trading community.",
  database: {
    host: env.DB_HOST || "127.0.0.1",
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || "root",
    password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "rahul_community",
    connectionLimit: Number(env.DB_CONNECTION_LIMIT) || 5,
  },
});

module.exports = getConfig;
