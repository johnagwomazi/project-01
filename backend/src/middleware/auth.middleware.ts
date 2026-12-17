import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { decode } from "node:punycode";


export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authorization = req.headers.authorization

        if(!authorization || !authorization.startsWith("Bearer")){
            throw new AppError("Authentication Required", 401)
        }

        const token = authorization.split("")[1]

        if(!token){
            throw new AppError("Authentication required", 401)
        }

        const decoded = verifyAccessToken(token)

        res.locals.userId = decoded.userId

        next()
    } catch (error) {
        if(error instanceof AppError){
            next(error)
            return
        }

        next(new AppError("invalid or expired acccess token", 401))
    }
}


