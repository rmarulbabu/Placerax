"use strict";

/**
 * Placera API entrypoint.
 *
 * Boots the HTTP server + Socket.IO, connects to MongoDB (with retry) and
 * Redis (optional), and wires graceful shutdown. Equivalent to the FastAPI
 * lifespan in app/main.py.
 */

const http = require("http");

const { settings } = require("./src/config/env");
const { configureLogging } = require("./src/config/logger");
const createLogger = require("./src/config/logger");
const { connectToMongo, closeMongoConnection } = require("./src/config/db");
const { connectToRedis, closeRedisConnection } = require("./src/config/redis");
const { createApp } = require("./src/app");
const { initSockets } = require("./src/sockets");
const connectionManager = require("./src/sockets/manager");
const { User } = require("./src/models");
const { Role, UserStatus } = require("./src/models/enums");
const { hashPassword } = require("./src/utils/security");

async function ensureSeedAdmin() {
  if (!settings.SEED_ADMIN_PASSWORD) return;
  const email = settings.SEED_ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    // Env is the source of truth for the seed admin password.
    await User.updateOne(
      { _id: existing.id },
      { $set: { password_hash: await hashPassword(settings.SEED_ADMIN_PASSWORD) } }
    );
    return;
  }
  await User.create({
    email,
    password_hash: await hashPassword(settings.SEED_ADMIN_PASSWORD),
    full_name: "Platform Admin",
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
    email_verified: true,
    onboarding_completed: true,
  });
  logger.info(`Seed admin created: ${email}`);
}

const logger = createLogger("placera.server");

async function start() {
  configureLogging(settings.DEBUG ? "DEBUG" : "INFO");

  // Connect dependencies (Mongo is required; Redis degrades gracefully).
  await connectToMongo();
  await ensureSeedAdmin();
  await connectToRedis();

  const app = createApp();
  const server = http.createServer(app);

  initSockets(server);
  await connectionManager.startPubsub();

  server.listen(settings.PORT, settings.HOST, () => {
    logger.info(`${settings.APP_NAME} API listening on http://${settings.HOST}:${settings.PORT}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}, shutting down...`);
    server.close();
    await connectionManager.stopPubsub();
    await closeRedisConnection();
    await closeMongoConnection();
    process.exit(0);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  logger.error(`Fatal startup error: ${String(err && err.stack ? err.stack : err)}`);
  process.exit(1);
});
