import { Schema, model, Types } from "mongoose"
import { string } from "zod"

interface ISubGoal {
    title: string
    description?: string
    goalId: Types.ObjectId
    userId: Types.ObjectId
    status: "pending" | "in_progress" | "completed"
    order: number
    startDate?: Date
    dueDate?: Date
    completedAt?: Date
    source: "manual" | "ai"
}

const subGoalSchema = new Schema<ISubGoal>({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
  },

  goalId: {
    type: Schema.Types.ObjectId,
    ref: "Goal",
    required: true,
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "in_pragress", "completed"],
    default: "pending",
  },

  order: {
    type: Number,
    required: true,
    min:1,
  },

  startDate: {
    type: Date,
  },

  dueDate: {
    type: Date,
  },

  completedAt: {
    type: Date,
  },

  source: {
    type: String,
    enum: ["manual", "ai"],
    default: "manual"
  },
},
{
    timestamps:true,
}
);


subGoalSchema.index({ goalId: 1, order: 1}, { unique: true })
subGoalSchema.index({ userId: 1, goalId: 1})

export const SubGoal = model<ISubGoal>("SubGoal", subGoalSchema)