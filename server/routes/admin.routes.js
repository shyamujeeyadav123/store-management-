import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { ROLES } from "../utils/constants.js";
import {
  createUserValidator,
  createStoreValidator,
} from "../validations/admin.validators.js";

const router = Router();

// All admin routes require an authenticated SYSTEM_ADMIN.
router.use(authenticate, authorize(ROLES.SYSTEM_ADMIN));

router.get("/dashboard", adminController.dashboard);

router.post("/users", validate(createUserValidator), adminController.createUser);
router.get("/users", adminController.listUsers);
router.get("/users/:id", adminController.getUser);

router.post("/stores", validate(createStoreValidator), adminController.createStore);
router.get("/stores", adminController.listStores);
router.get("/stores/:id", adminController.getStore);

export default router;
