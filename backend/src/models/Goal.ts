import { Schema, model, Types } from "mongoose";
import { required } from "zod/mini";

interface IGoal{
    title: string
    description?: string
    userId: Types.ObjectId
    status: "active" | "completed" | "paused"
}

const goalSchema = new Schema({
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
},

{
    timestamps: true,
},)

export const Goal = model("Goal", goalSchema)