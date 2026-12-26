import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.js";
import { createSubGoal, getSubGoals, getSubGoalById, updateSubGoal, deleteSubGoal, completeSubGoal } from "../controllers/subGoal.controller.js";
import { createSubGoalSchema, updateSubGoalSchema } from "../validations/subGoal.validation.js";
import { updatedGoalSchema } from "../validations/goal.validation.js";

const router = Router()

router.use(authenticate)

router.post("/:goalId/subgoals", validate(createSubGoalSchema), getSubGoals)
router.get("/:goalId/subgoals", getSubGoals)
router.get("/:goalId/subgoals/:subGoalId", getSubGoalById);
router.patch("/:goalId/subgoals/:subGoalId", validate(updateSubGoalSchema), updateSubGoal)
router.delete("/:goalid/subgoals/:subGoalId/complete", completeSubGoal)

export default router