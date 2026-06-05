import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import * as ratingService from "../services/rating.service.js";

export const submitRating = asyncHandler(async (req, res) => {
  const rating = await ratingService.submitRating(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: "Rating submitted",
    data: { rating },
  });
});

export const updateRating = asyncHandler(async (req, res) => {
  const rating = await ratingService.updateRating(req.user.id, req.params.id, req.body);
  sendSuccess(res, { message: "Rating updated", data: { rating } });
});
