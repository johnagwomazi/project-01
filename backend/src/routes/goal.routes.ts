import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.js";
import { createGoal, getGoals, getGoalById, updateGoal, deleteGoal, } from "../controllers/goal.controller.js";
import { createGoalSchema, updatedGoalSchema, } from "../validations/goal.validation.js";

const router = Router()

router.post("/", authenticate, validate(createGoalSchema), createGoal)
router.get("/", authenticate, getGoals)
router.get("/:goalId", authenticate, getGoalById)
router.patch("/:goalId", authenticate, validate(updatedGoalSchema), updateGoal);
router.delete("/:goalId", authenticate, deleteGoal)

export default router