import sequelize from "../config/database.js";
import User from "./user.model.js";
import Store from "./store.model.js";
import Rating from "./rating.model.js";

// A store is owned by one user (store owner).
User.hasOne(Store, { foreignKey: "owner_id", as: "store" });
Store.belongsTo(User, { foreignKey: "owner_id", as: "owner" });

// A user can submit many ratings.
User.hasMany(Rating, { foreignKey: "user_id", as: "ratings", onDelete: "CASCADE" });
Rating.belongsTo(User, { foreignKey: "user_id", as: "user" });

// A store can receive many ratings.
Store.hasMany(Rating, { foreignKey: "store_id", as: "ratings", onDelete: "CASCADE" });
Rating.belongsTo(Store, { foreignKey: "store_id", as: "store" });

const db = {
  sequelize,
  User,
  Store,
  Rating,
};

export { sequelize, User, Store, Rating };
export default db;
