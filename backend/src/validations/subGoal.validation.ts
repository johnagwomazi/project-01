import { z } from "zod";


export const createSubGoalSchema = z.object({
    title: z.string().trim().min(1, "Sub-goal title is required"),

    description: z.string().trim().optional(),

    startDate: z.coerce.date().optional(),

    dueDate: z.coerce.date().optional(),
})


export type CreateSubGoalInput = z.infer<typeof createSubGoalSchema>

export const updateSubGoalSchema = createSubGoalSchema.partial().refine(
    (data) => Object.keys(data).length > 0, 
    {
        message: "At least one field must be provied for update",
    }
) 

export type UpdateSubGoalInput = z.infer<typeof updateSubGoalSchema>