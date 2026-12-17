import { model, Schema, Types } from "mongoose"

interface IRefreshSession {
    userId: Types.ObjectId
    tokenHash: string
    expiresAt:Date
    revokedAt:Date|null
}

const refreshSessionSchema = new Schema<IRefreshSession>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null
        },

    },

    {
        timestamps: true,
    }
)

//automatically remove expired session records
refreshSessionSchema.index(
    { expiresAt: 1},
    {expireAfterSeconds: 0},
)

export const RefreshSession = model<IRefreshSession>(
    "RefreshSession",
    refreshSessionSchema
)