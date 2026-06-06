import sequelize, { connectWithRetry } from "../config/database.js";
import { runStartupMigrations } from "../config/migrations.js";
import { User, Store, Rating } from "../models/index.js";
import { ROLES } from "../utils/constants.js";

/**
 * Core accounts that must ALWAYS exist (one per role), plus a few
 * extras to give the dashboards realistic data. Names are >= 20
 * characters to satisfy the platform validation rules. Passwords are
 * hashed automatically by the User model's `beforeSave` bcrypt hook.
 */
const usersSeed = [
  {
    name: "System Administrator Example",
    email: "admin@example.com",
    password: "Admin@123",
    address: "1 Admin Plaza, Control Center, Metro City",
    role: ROLES.SYSTEM_ADMIN,
  },
  {
    name: "Store Owner Example Account",
    email: "owner@example.com",
    password: "Owner@123",
    address: "42 Market Street, Commerce District",
    role: ROLES.STORE_OWNER,
  },
  {
    name: "Normal User Example Account",
    email: "user@example.com",
    password: "User@123",
    address: "12 Greenway Lane, Suburbia",
    role: ROLES.NORMAL_USER,
  },
  {
    name: "Second Normal User Example",
    email: "user2@example.com",
    password: "User@123",
    address: "5 Hilltop Road, Northside",
    role: ROLES.NORMAL_USER,
  },
];

const storesSeed = [
  {
    name: "Example Owner Storefront",
    email: "store@example.com",
    address: "42 Market Street, Commerce District",
    ownerEmail: "owner@example.com",
  },
  {
    name: "City Center Example Bookstore",
    email: "books@example.com",
    address: "200 Central Square, Metro City",
    ownerEmail: null,
  },
];

const ratingsSeed = [
  { userEmail: "user@example.com", storeEmail: "store@example.com", rating: 5 },
  { userEmail: "user2@example.com", storeEmail: "store@example.com", rating: 3 },
  { userEmail: "user@example.com", storeEmail: "books@example.com", rating: 4 },
];

/**
 * Idempotent seed. Safe to run any number of times: it creates missing
 * records and never duplicates existing ones. It also repairs the role
 * on the core accounts if it ever drifts from the expected value.
 */
export const runSeed = async ({ exitProcess = true } = {}) => {
  try {
    console.log("Seeding database (idempotent)...");

    const userMap = {};
    for (const data of usersSeed) {
      const [user, created] = await User.findOrCreate({
        where: { email: data.email },
        defaults: data,
      });

      // Repair role if an existing account drifted from the expected role.
      if (!created && user.role !== data.role) {
        user.role = data.role;
        await user.save();
        console.log(`Repaired role for ${data.email} -> ${data.role}`);
      }

      userMap[user.email] = user;
      console.log(`${created ? "Created" : "Exists "} user: ${data.email} (${data.role})`);
    }

    const storeMap = {};
    for (const data of storesSeed) {
      const owner = data.ownerEmail ? userMap[data.ownerEmail] : null;
      const [store] = await Store.findOrCreate({
        where: { email: data.email },
        defaults: {
          name: data.name,
          email: data.email,
          address: data.address,
          owner_id: owner ? owner.id : null,
        },
      });
      storeMap[store.email] = store;
    }

    for (const r of ratingsSeed) {
      const user = userMap[r.userEmail];
      const store = storeMap[r.storeEmail];
      if (!user || !store) continue;
      await Rating.findOrCreate({
        where: { user_id: user.id, store_id: store.id },
        defaults: { user_id: user.id, store_id: store.id, rating: r.rating },
      });
    }

    console.log("Seed complete. Test accounts:");
    console.log("  SYSTEM_ADMIN -> admin@example.com / Admin@123");
    console.log("  STORE_OWNER  -> owner@example.com / Owner@123");
    console.log("  NORMAL_USER  -> user@example.com  / User@123");

    if (exitProcess) process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    if (exitProcess) process.exit(1);
    else throw error;
  }
};

// Allow running directly: `npm run seed`.
const isDirectRun = process.argv[1] && process.argv[1].endsWith("seed.js");
if (isDirectRun) {
  (async () => {
    await connectWithRetry();
    await runStartupMigrations();
    await sequelize.sync();
    await runSeed({ exitProcess: true });
  })();
}
