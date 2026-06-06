import app from "./app.js";
import env from "./config/env.js";
import sequelize, { connectWithRetry } from "./config/database.js";
import { runStartupMigrations } from "./config/migrations.js";
import "./models/index.js";
import { runSeed } from "./seeders/seed.js";

let server;

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await sequelize.close();
    console.log("Closed HTTP server and database connections.");
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exit(1);
  }
};

const start = async () => {
  try {
    await connectWithRetry();
    await runStartupMigrations();

    // Create missing tables only. Schema changes should go through migrations.
    await sequelize.sync();
    console.log("Models synchronised.");

    if (env.seedOnStart) {
      await runSeed({ exitProcess: false });
    }

    server = app.listen(env.port, () => {
      console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
    });

    // Friendly handling for common listen errors (e.g. port already in use).
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `\nPort ${env.port} is already in use.\n` +
            `Another process (likely a previous server) is still running.\n` +
            `Stop it first, then retry:\n` +
            `  lsof -nP -ti :${env.port} | xargs kill\n`
        );
      } else {
        console.error("HTTP server error:", error);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Graceful shutdown on termination signals.
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Safety nets for unexpected failures.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

start();
