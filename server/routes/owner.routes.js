import { Router } from "express";
import * as ownerController from "../controllers/owner.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { ROLES } from "../utils/constants.js";

const router = Router();

router.use(authenticate, authorize(ROLES.STORE_OWNER));

router.get("/dashboard", ownerController.dashboard);

export default router;
