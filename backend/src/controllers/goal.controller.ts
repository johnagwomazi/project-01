import type { Request, Response, NextFunction } from "express";
import { Goal } from "../models/Goal.js";
import { AppError } from "../utils/AppError.js";
import type { CreateGoalInput, updateGoalInput } from "../validations/goal.validation.js";
import { success } from "zod";


export const createGoal = async (
    req: Request<{},{}, CreateGoalInput>,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {

        const { title, description, status } = req.body
        
        const userId = res.locals.userId as string

        const goal = await Goal.create({
            title,
            description,
            status,
            userId,
        })

        res.status(201).json({
            success: true,
            message: "Goal created successfully",
            data: goal,
        })
    }catch(error){
        next(error)
    }
}


export const getGoals = async ( 
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const userId = res.locals.userId as string

        const goals = await Goal.find({userId}).sort({
            createdAt: -1,
        })

        res.status(200).json({
            success: true,
            results: goals.length,
            data: goals
        })
    } catch (error) {
        next(error)
    }
}

export const getGoalById = async (
    req: Request<{goalId:string}>,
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

         if (!goal){
            throw new AppError("Goal not found", 404)
         }

         res.status(200).json({
            sucess:true,
            data: goal,
         })
    } catch (error) {
        next(error)
    }
}


export const updateGoal = async (
    req: Request<{goalId: string}, {}, Partial<updateGoalInput>>,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const { goalId } = req.params

        const userId = res.locals.userIs as string

        const updatedGoal = await Goal.findOneAndUpdate(
            { _id: goalId, userId },
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        )

        if(!updatedGoal){
            throw new AppError("Goal not found", 404)
        }

        res.status(200).json({
            success: true,
            message: "Goal updated successfully",
            data: updatedGoal,
        })
    } catch (error) {
        next(error)
    }
}


export const deleteGoal = async (
    req: Request<{ goalId: string}>,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        const { goalId } = req.params

        const userId = res.locals.userId as string

        const deletedGoal = await Goal.findOneAndDelete({
            _id: goalId,
            userId,
        })

        if(!deletedGoal){
            throw new AppError("Goal not found", 404)
        }

        res.status(200).json({
            success: true,
            message: "Goal deleted successfully",
        })
    } catch (error) {
        next(error)
    }
}


