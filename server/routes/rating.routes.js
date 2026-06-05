import { Router } from "express";
import * as ratingController from "../controllers/rating.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { ROLES } from "../utils/constants.js";
import {
  createRatingValidator,
  updateRatingValidator,
} from "../validations/rating.validators.js";

const router = Router();

router.use(authenticate, authorize(ROLES.NORMAL_USER));

router.post("/", validate(createRatingValidator), ratingController.submitRating);
router.put("/:id", validate(updateRatingValidator), ratingController.updateRating);

export default router;
