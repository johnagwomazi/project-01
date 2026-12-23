import type { Request, Response, NextFunction } from "express";
import { Goal } from "../models/Goal.js";
import { SubGoal } from "../models/SubGoal.js";
import { AppError } from "../utils/AppError.js";
import type { CreateSubGoalInput, UpdateSubGoalInput } from "../validations/subGoal.validation.js"
import { success } from "zod";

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


export const getSubGoals = async (
    req: Request<{ goalId: string}>,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const { goalId } = req.params

        const userId = res.locals.userId as string

        const goal = await Goal.findOne({
            _id: goalId,
            userId,
        })

        if(!goal) {
            throw new AppError("Goal not found", 404)
        }

        const subGoals = await SubGoal.find({
            goalId,
            userId,
        }).sort({ order: 1 })

        res.status(200).json({
            success: true,
            results: subGoals.length,
            data: subGoals,
        })
    } catch (error) {
        next(error)
    }
}


export const getSubGoalById = async (
    req: Request<{ 
        goalId: string
        subGoalId: string
     }>,
     res: Response,
     next: NextFunction
):Promise<void> => {
    try {
        const { goalId, subGoalId } = req.params

        const userId = res.locals.userId as string

        const subGoal = await SubGoal.findOne({
            _id: subGoalId,
            goalId,
            userId,
        })

        if(!subGoal) {
            throw new AppError("Sub goal not found", 404)
        }

        res.status(200).json({
            success: true,
            data: subGoal,
        })
    } catch (error) {
        next(error)
    }
}


export const updateSubGoal = async (
    req: Request<{ 
        goalId: string
        subGoalId: string
    }, {}, UpdateSubGoalInput>,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const { goalId, subGoalId} = req.params

        const userId = res.locals.userId as string

        const goal = await Goal.findOne({
            _id: goalId,
            userId,
        })

        if(!goal) {
            throw new AppError("Goal not found", 404)
        }

        const updatedSubGoal = await SubGoal.findOneAndUpdate(
            {
                _id: subGoalId,
                goalId,
                userId,
            },

            {
                $set: req.body,
            },

            {
                returnDocument: "after",
                runValidators: true,
            },
        )

        if(!updateSubGoal) {
            throw new AppError(" sub-goal not found", 404)
        }

        res.status(200).json({
            success: true,
            message: "sub-goal updated successfully",
            data: updateSubGoal,
        })
    }catch(error){
        next(error)
    }
}