import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

/**
 * Run a set of express-validator chains and short-circuit
 * with a 400 if any of them fail.
 */
export const validate = (validations) => async (req, res, next) => {
  await Promise.all(validations.map((validation) => validation.run(req)));

  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const details = errors.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(ApiError.badRequest("Validation failed", details));
};
