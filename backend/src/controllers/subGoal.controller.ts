import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import { Goal } from "../models/Goal.js";
import { SubGoal } from "../models/SubGoal.js";
import { AppError } from "../utils/AppError.js";

import type {
  CreateSubGoalInput,
  UpdateSubGoalInput,
} from "../validations/subGoal.validation.js";

export const createSubGoal = async (
  req: Request<{ goalId: string }, {}, CreateSubGoalInput>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId } = req.params;
    const userId = res.locals.userId as string;

    const { title, description, startDate, dueDate } = req.body;

    const goal = await Goal.findOne({
      _id: goalId,
      userId,
    });

    if (!goal) {
      throw new AppError("Goal not found", 404);
    }

    if (goal.status !== "active") {
      throw new AppError(
        "Cannot add sub-goals to a paused or completed goal",
        400,
      );
    }

    const lastSubGoal = await SubGoal.findOne({
      goalId,
      userId,
    })
      .sort({ order: -1 })
      .select({ order: 1 });

    const nextOrder = lastSubGoal ? lastSubGoal.order + 1 : 1;

    const existingInProgress = await SubGoal.exists({
      goalId,
      userId,
      status: "in_progress",
    });

    const status = existingInProgress ? "pending" : "in_progress";

    const subGoal = await SubGoal.create({
      title,
      description,
      goalId,
      userId,
      order: nextOrder,
      status,
      startDate,
      dueDate,
      source: "manual",
    });

    res.status(201).json({
      success: true,
      message: "Sub-goal created successfully",
      data: subGoal,
    });
  } catch (error) {
    next(error);
  }
};

export const getSubGoals = async (
  req: Request<{ goalId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId } = req.params;
    const userId = res.locals.userId as string;

    const goal = await Goal.findOne({
      _id: goalId,
      userId,
    });

    if (!goal) {
      throw new AppError("Goal not found", 404);
    }

    const subGoals = await SubGoal.find({
      goalId,
      userId,
    }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      results: subGoals.length,
      data: subGoals,
    });
  } catch (error) {
    next(error);
  }
};

export const getSubGoalById = async (
  req: Request<{
    goalId: string;
    subGoalId: string;
  }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId, subGoalId } = req.params;
    const userId = res.locals.userId as string;

    const subGoal = await SubGoal.findOne({
      _id: subGoalId,
      goalId,
      userId,
    });

    if (!subGoal) {
      throw new AppError("Sub-goal not found", 404);
    }

    res.status(200).json({
      success: true,
      data: subGoal,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSubGoal = async (
  req: Request<
    {
      goalId: string;
      subGoalId: string;
    },
    {},
    UpdateSubGoalInput
  >,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId, subGoalId } = req.params;
    const userId = res.locals.userId as string;

    const goal = await Goal.findOne({
      _id: goalId,
      userId,
    });

    if (!goal) {
      throw new AppError("Goal not found", 404);
    }

    if (goal.status !== "active") {
      throw new AppError(
        "Cannot update sub-goals under a paused or completed goal",
        400,
      );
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
    );

    if (!updatedSubGoal) {
      throw new AppError("Sub-goal not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Sub-goal updated successfully",
      data: updatedSubGoal,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteSubGoal = async (
  req: Request<{ goalId: string; subGoalId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId, subGoalId } = req.params;
    const userId = res.locals.userId as string;

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const goal = await Goal.findOne({
          _id: goalId,
          userId,
        }).session(session);

        if (!goal) {
          throw new AppError("Goal not found", 404);
        }

        if (goal.status !== "active") {
          throw new AppError(
            "Cannot delete sub-goals under a paused or completed goal",
            400,
          );
        }

        const subGoal = await SubGoal.findOne({
          _id: subGoalId,
          goalId,
          userId,
        }).session(session);

        if (!subGoal) {
          throw new AppError("Sub-goal not found", 404);
        }

        if (subGoal.status === "completed") {
          throw new AppError("Completed sub-goals cannot be deleted", 400);
        }

        const wasInProgress = subGoal.status === "in_progress";

        await SubGoal.deleteOne({
          _id: subGoalId,
          goalId,
          userId,
        }).session(session);

        const remainingSubGoals = await SubGoal.find({
          goalId,
          userId,
        })
          .sort({ order: 1 })
          .session(session);

        if (wasInProgress && remainingSubGoals.length > 0) {
          const nextSubGoal = remainingSubGoals.find(
            (item) => item.status === "pending",
          );

          if (nextSubGoal) {
            nextSubGoal.status = "in_progress";
            await nextSubGoal.save({ session });
          }
        }

        // Temporarily move existing order values to negative numbers.
        for (const item of remainingSubGoals) {
          item.order = -item.order;
          await item.save({ session });
        }

        // Reassign consecutive order values.
        for (let index = 0; index < remainingSubGoals.length; index++) {
          const item = remainingSubGoals[index];

          item.order = index + 1;
          await item.save({ session });
        }
      });

      res.status(200).json({
        success: true,
        message: "Sub-goal deleted successfully",
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    next(error);
  }
};


export const completeSubGoal = async (
  req: Request<{
    goalId: string;
    subGoalId: string;
  }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { goalId, subGoalId } = req.params;
    const userId = res.locals.userId as string;

    const session = await mongoose.startSession();

    try {
      let completedSubGoal;

      await session.withTransaction(async () => {
        const goal = await Goal.findOne({
          _id: goalId,
          userId,
        }).session(session);

        if (!goal) {
          throw new AppError("Goal not found", 404);
        }

        if (goal.status !== "active") {
          throw new AppError("Goal is not active", 400);
        }

        const subGoal = await SubGoal.findOne({
          _id: subGoalId,
          goalId,
          userId,
          status: "in_progress",
        }).session(session);

        if (!subGoal) {
          throw new AppError(
            "Sub-goal not found or is not currently in progress",
            400,
          );
        }

        subGoal.status = "completed";
        subGoal.completedAt = new Date();

        await subGoal.save({ session });

        const nextSubGoal = await SubGoal.findOne({
          goalId,
          userId,
          status: "pending",
          order: { $gt: subGoal.order },
        })
          .sort({ order: 1 })
          .session(session);

        if (nextSubGoal) {
          nextSubGoal.status = "in_progress";
          await nextSubGoal.save({ session });
        } else {
          const remainingSubGoals = await SubGoal.countDocuments({
            goalId,
            userId,
            status: { $ne: "completed" },
          }).session(session);

          if (remainingSubGoals === 0) {
            goal.status = "completed";
            await goal.save({ session });
          }
        }

        completedSubGoal = subGoal;
      });

      res.status(200).json({
        success: true,
        message: "Sub-goal completed successfully",
        data: completedSubGoal,
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    next(error);
  }
};
