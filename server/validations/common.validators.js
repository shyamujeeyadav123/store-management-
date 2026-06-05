import { body } from "express-validator";
import { ROLE_VALUES } from "../utils/constants.js";

/**
 * Shared field validators reused across auth and admin flows.
 * Rules:
 *  - Name: 20-60 chars
 *  - Address: max 400 chars
 *  - Password: 8-16 chars, >=1 uppercase, >=1 special char
 *  - Email: valid format
 */
export const nameRule = body("name")
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage("Name must be between 20 and 60 characters");

export const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("A valid email is required")
  .normalizeEmail();

export const addressRule = body("address")
  .optional({ nullable: true })
  .trim()
  .isLength({ max: 400 })
  .withMessage("Address must be at most 400 characters");

export const passwordRule = body("password")
  .isLength({ min: 8, max: 16 })
  .withMessage("Password must be 8 to 16 characters")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter")
  .matches(/[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'/`~+=]/)
  .withMessage("Password must contain at least one special character");

export const roleRule = body("role")
  .optional()
  .isIn(ROLE_VALUES)
  .withMessage(`Role must be one of: ${ROLE_VALUES.join(", ")}`);
