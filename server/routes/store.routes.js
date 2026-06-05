import { Router } from "express";
import * as storeController from "../controllers/store.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../utils/constants.js";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize(ROLES.NORMAL_USER, ROLES.SYSTEM_ADMIN),
  storeController.listStores
);

export default router;
