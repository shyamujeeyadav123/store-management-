import dotenv from "dotenv";

dotenv.config();

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null) return fallback;
  return ["true", "1", "yes"].includes(String(value).toLowerCase());
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "5000", 10),

  db: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306", 10),
    name: process.env.DB_NAME || "store_rating",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  },

  jwt: {
    secret: process.env.JWT_SECRET || "super_secret_change_me",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },

  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  seedOnStart: toBool(process.env.SEED_ON_START, false),

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || "300", 10),
  },
};

export default env;
