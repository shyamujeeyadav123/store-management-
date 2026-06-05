import { body } from "express-validator";
import {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  roleRule,
} from "./common.validators.js";

export const createUserValidator = [
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  roleRule,
];

export const createStoreValidator = [
  body("name")
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("Store name is required (max 255 characters)"),
  emailRule,
  addressRule,
  body("ownerId")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("ownerId must be a valid user id"),
];
