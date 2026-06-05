import { body, param } from "express-validator";
import { RATING_MAX, RATING_MIN } from "../utils/constants.js";

export const createRatingValidator = [
  body("storeId").isInt({ min: 1 }).withMessage("storeId is required"),
  body("rating")
    .isInt({ min: RATING_MIN, max: RATING_MAX })
    .withMessage(`Rating must be an integer between ${RATING_MIN} and ${RATING_MAX}`),
];

export const updateRatingValidator = [
  param("id").isInt({ min: 1 }).withMessage("A valid rating id is required"),
  body("rating")
    .isInt({ min: RATING_MIN, max: RATING_MAX })
    .withMessage(`Rating must be an integer between ${RATING_MIN} and ${RATING_MAX}`),
];
