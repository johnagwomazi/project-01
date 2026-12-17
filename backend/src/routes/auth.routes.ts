import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validation.js";
import { registerSchema, loginSchema } from "../validations/auth.validation.js";
import { refresh } from "../controllers/auth.controller.js";

const router = Router()

router.post("/register", validate(registerSchema), register)
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refresh);

export default router