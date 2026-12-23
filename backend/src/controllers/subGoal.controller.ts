import type { Request, Response, NextFunction } from "express";
import { Goal } from "../models/Goal.js";
import { SubGoal } from "../models/SubGoal.js";
import { AppError } from "../utils/AppError.js";
import type { CreateSubGoalInput } from "../validations/subGoal.validation.js"

export const createSubGoal = async (
    req: Request<{goalId: string}, {}, CreateSubGoalInput>,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const { goalId } = req.params

        const userId = res.locals.userId as string

        const { title, description, startDate, dueDate } = req.body

        const goal = await Goal.findOne({
            _id: goalId,
            userId
        })

        if(!goal){
            throw new AppError("Goal not found", 404)
        }

        const existingSubGoals = await SubGoal.find({
            goalId,
            userId,
        }).sort({order: 1})

        const nextOrder = existingSubGoals.length + 1

        const status = existingSubGoals.length === 0? "in_progress" : "pending"

        const subGoal = await SubGoal.create({
          title,
          description,
          goalId,
          userId,
          order: nextOrder,
          status,
          startDate,
          dueDate,
          source: "manual"
        });

        res.status(201).json({
            success: true,
            message: "Sub-goal created successfully",
            data: subGoal,
        })
    } catch (error) {
        next(error)
    }
}