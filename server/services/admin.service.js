import { Op, fn, col, literal } from "sequelize";
import { User, Store, Rating } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { ROLES } from "../utils/constants.js";
import { parsePagination, parseSort } from "../utils/query.js";

export const getDashboardStats = async () => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    User.count(),
    Store.count(),
    Rating.count(),
  ]);
  return { totalUsers, totalStores, totalRatings };
};

export const createUser = async ({ name, email, password, address, role }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw ApiError.conflict("Email is already registered");
  }
  const user = await User.create({
    name,
    email,
    password,
    address,
    role: role || ROLES.NORMAL_USER,
  });
  return user.toSafeJSON();
};

export const createStore = async ({ name, email, address, ownerId }) => {
  const existingStore = await Store.findOne({ where: { email } });
  if (existingStore) {
    throw ApiError.conflict("A store with this email already exists");
  }

  if (ownerId) {
    const owner = await User.findByPk(ownerId);
    if (!owner) {
      throw ApiError.badRequest("The specified owner does not exist");
    }
    if (owner.role !== ROLES.STORE_OWNER) {
      throw ApiError.badRequest("The specified owner must have the STORE_OWNER role");
    }
    const ownedStore = await Store.findOne({ where: { owner_id: ownerId } });
    if (ownedStore) {
      throw ApiError.conflict("This owner is already linked to another store");
    }
  }

  const store = await Store.create({ name, email, address, owner_id: ownerId || null });
  return store.toJSON();
};

export const listUsers = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const [sortField, sortOrder] = parseSort(
    query,
    ["name", "email", "address", "role", "created_at"],
    "name"
  );

  const where = {};
  if (query.name) where.name = { [Op.like]: `%${query.name}%` };
  if (query.email) where.email = { [Op.like]: `%${query.email}%` };
  if (query.address) where.address = { [Op.like]: `%${query.address}%` };
  if (query.role) where.role = query.role;

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ["password"] },
    order: [[sortField, sortOrder]],
    limit,
    offset,
  });

  return { count, rows, page, limit };
};

export const getUserById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ["password"] },
    include: [{ model: Store, as: "store" }],
  });
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const result = user.toJSON();

  // Store owners expose their store's average rating.
  if (user.role === ROLES.STORE_OWNER && result.store) {
    const avg = await Rating.findOne({
      where: { store_id: result.store.id },
      attributes: [[fn("AVG", col("rating")), "averageRating"]],
      raw: true,
    });
    result.store.averageRating = avg?.averageRating
      ? Number(parseFloat(avg.averageRating).toFixed(2))
      : 0;
  }

  return result;
};

export const listStores = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const [sortField, sortOrder] = parseSort(
    query,
    ["name", "email", "address", "created_at"],
    "name"
  );

  const where = {};
  if (query.name) where.name = { [Op.like]: `%${query.name}%` };
  if (query.email) where.email = { [Op.like]: `%${query.email}%` };
  if (query.address) where.address = { [Op.like]: `%${query.address}%` };

  const { count, rows } = await Store.findAndCountAll({
    where,
    attributes: {
      include: [
        [
          literal(
            "(SELECT COALESCE(AVG(r.rating), 0) FROM ratings AS r WHERE r.store_id = `Store`.`id`)"
          ),
          "averageRating",
        ],
      ],
    },
    include: [{ model: User, as: "owner", attributes: ["id", "name", "email"] }],
    order: [[sortField, sortOrder]],
    limit,
    offset,
    subQuery: false,
  });

  const formatted = rows.map((row) => {
    const json = row.toJSON();
    json.averageRating = json.averageRating
      ? Number(parseFloat(json.averageRating).toFixed(2))
      : 0;
    return json;
  });

  return { count, rows: formatted, page, limit };
};

export const getStoreById = async (id) => {
  const store = await Store.findByPk(id, {
    include: [
      { model: User, as: "owner", attributes: ["id", "name", "email"] },
      {
        model: Rating,
        as: "ratings",
        include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
      },
    ],
  });
  if (!store) {
    throw ApiError.notFound("Store not found");
  }

  const json = store.toJSON();
  const totalRatings = json.ratings.length;
  const averageRating = totalRatings
    ? Number(
        (json.ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2)
      )
    : 0;

  json.averageRating = averageRating;
  json.totalRatings = totalRatings;
  return json;
};
