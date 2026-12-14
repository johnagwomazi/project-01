import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js"
import { AppError } from "../utils/AppError.js"


export const errorHandler: ErrorRequestHandler = ( error, req, res, next) => {
    console.log("Error:", error)

    const isAppError = error instanceof AppError

    const statusCode = isAppError ? error.statusCode:500

    const message = env.nodeEnv === "development" || isAppError ? error.message : "internal Server Error"

    res.status(statusCode).json({
        success:false,
        message,
    })
    
}