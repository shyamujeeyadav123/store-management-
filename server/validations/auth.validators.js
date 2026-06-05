import { body } from "express-validator";
import {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
} from "./common.validators.js";

export const registerValidator = [nameRule, emailRule, addressRule, passwordRule];

export const loginValidator = [
  body("email").trim().isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8, max: 16 })
    .withMessage("New password must be 8 to 16 characters")
    .matches(/[A-Z]/)
    .withMessage("New password must contain at least one uppercase letter")
    .matches(/[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'/`~+=]/)
    .withMessage("New password must contain at least one special character"),
];
