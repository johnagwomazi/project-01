import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validation.js";
import { validateOrigin } from "../middleware/originValidation.js";
import { registerSchema, loginSchema } from "../validations/auth.validation.js";
import {
  refresh,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router()

router.post("/register", validate(registerSchema), register)
router.post("/login", validateOrigin, validate(loginSchema), login);
router.post("/refresh", validateOrigin,  refresh);
router.post("/logout", validateOrigin, logout);
router.get("/me", authenticate, getCurrentUser);

export default router