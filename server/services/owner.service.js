import { fn, col } from "sequelize";
import { Store, Rating, User } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

/**
 * Build the store owner dashboard: average rating and the
 * list of users who rated the owner's store.
 */
export const getOwnerDashboard = async (ownerId) => {
  const store = await Store.findOne({ where: { owner_id: ownerId } });
  if (!store) {
    throw ApiError.notFound("No store is linked to this owner account");
  }

  const avgRow = await Rating.findOne({
    where: { store_id: store.id },
    attributes: [[fn("AVG", col("rating")), "averageRating"]],
    raw: true,
  });

  const averageRating = avgRow?.averageRating
    ? Number(parseFloat(avgRow.averageRating).toFixed(2))
    : 0;

  const ratings = await Rating.findAll({
    where: { store_id: store.id },
    include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
    order: [["updated_at", "DESC"]],
  });

  const ratedUsers = ratings.map((r) => {
    const json = r.toJSON();
    return {
      userId: json.user?.id,
      name: json.user?.name,
      email: json.user?.email,
      rating: json.rating,
      ratedAt: json.updated_at,
    };
  });

  return {
    store: { id: store.id, name: store.name, email: store.email, address: store.address },
    averageRating,
    totalRatings: ratedUsers.length,
    ratedUsers,
  };
};
