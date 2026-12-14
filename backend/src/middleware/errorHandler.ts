import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js"


export const errorHandler: ErrorRequestHandler = ( error, req, res, next) => {
    console.log("Error:", error)

    const statusCode = 500

    const message = env.nodeEnv === "development" ? error.message : "internal Server Error"

    res.status(statusCode).json({
        success: false,
        message,
    })
}