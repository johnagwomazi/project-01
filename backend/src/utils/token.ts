import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken"
import { env } from "../config/env.js"

interface AcessTokenPayload {
    userId: string
}

export const generateAccessToken = (userId:string): string => {
    const payload: AcessTokenPayload = { userId }

    return jwt.sign(payload, env.jwtAccessSecret, {
        expiresIn: env.jwtAccessExpiresIn as SignOptions["expiresIn"]
    })
}

export const verifyAccessToken = (token: string): AcessTokenPayload => {
    const decoded = jwt.verify(token, env.jwtAccessSecret)

    if (typeof decoded === "string"|| typeof decoded.userId === "string") {
        throw new Error ("invalid access token payload")
    }

    return {
        userId: decoded.expuserId,
    }
}
