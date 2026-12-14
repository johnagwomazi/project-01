import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js"
import { AppError } from "../utils/AppError.js"
import { success, ZodError } from "zod";


export const errorHandler: ErrorRequestHandler = ( error, req, res, next) => {
    console.log("Error:", error)

    if(error instanceof ZodError){
        return res.status(400).json({
            success:false,
            message:"validation failed",
            error:error.issues.map((issue)=>({
                field: issue.path.join("."),
                message:issue.message,
            }))
        })
    }
        const isAppError = error instanceof AppError

        const statusCode = isAppError ? error.statusCode:500

        const message = env.nodeEnv === "development" || isAppError ? error.message : "internal server error"

        res.status(statusCode).json({
            sucess: false,
            message,
        })

    }    