import { Sequelize } from "sequelize";
import env from "./env.js";

const isTest = env.nodeEnv === "test";

const define = {
  underscored: true,
  timestamps: true,
};

const sequelize = isTest
  ? new Sequelize("sqlite::memory:", { logging: false, define })
  : new Sequelize(env.db.name, env.db.user, env.db.password, {
      host: env.db.host,
      port: env.db.port,
      dialect: "mysql",
      logging: env.nodeEnv === "development" ? console.log : false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      define,
    });

/**
 * Connect with a few retries so the API can wait for the DB container
 * to become available when running under Docker Compose.
 */
export const connectWithRetry = async (retries = 10, delayMs = 5000) => {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await sequelize.authenticate();
      console.log("Database connection established successfully.");
      return;
    } catch (error) {
      console.error(
        `Database connection attempt ${attempt}/${retries} failed: ${error.message}`
      );
      if (attempt === retries) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

export default sequelize;
