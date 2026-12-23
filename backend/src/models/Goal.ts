import { Schema, model, Types } from "mongoose";


interface IGoal{
    title: string
    description?: string
    userId: Types.ObjectId
    status: "active" | "completed" | "paused"
    startDate?: Date
    targetDate?: Date
}

const goalSchema = new Schema<IGoal>({
    title: {
        type: String,
        required: true,
        trim: true,
    },

    description: {
        type: String,
        trim: true,
    },

    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    status: {
        type: String,
        enum: ["active", "completed", "paused"],
        default: "active",
    },

    startDate: {
        type: Date,
    },

    targetDate: {
        type: Date,
    },
},

{
    timestamps: true,
},)

export const Goal = model<IGoal>("Goal", goalSchema)