import { Store, Rating } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

export const submitRating = async (userId, { storeId, rating }) => {
  const store = await Store.findByPk(storeId);
  if (!store) {
    throw ApiError.notFound("Store not found");
  }

  const existing = await Rating.findOne({
    where: { user_id: userId, store_id: storeId },
  });
  if (existing) {
    throw ApiError.conflict("You have already rated this store. Update your rating instead.");
  }

  const created = await Rating.create({
    user_id: userId,
    store_id: storeId,
    rating,
  });
  return created.toJSON();
};

export const updateRating = async (userId, ratingId, { rating }) => {
  const record = await Rating.findByPk(ratingId);
  if (!record) {
    throw ApiError.notFound("Rating not found");
  }
  if (record.user_id !== userId) {
    throw ApiError.forbidden("You can only update your own rating");
  }

  record.rating = rating;
  await record.save();
  return record.toJSON();
};
