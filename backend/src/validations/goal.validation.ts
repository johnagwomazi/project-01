import {z} from "zod";

export const createGoalSchema = z.object({
    title: z.string().trim().min(1, "Goal tittle is required"),
    description: z.string().trim().optional(),
    status: z.enum(["active", "completed", "paused"]).optional(),
})

export type CreateGoalInput = z.infer<typeof createGoalSchema>;