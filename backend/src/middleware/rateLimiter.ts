import {rateLimit} from "express-rate-limit"

export const rateLimiter = rateLimit(({
    windowMs: 15*60*1000,
    limit:100,
    message:{
        success:false,
        message:"Too many requests. Please try again later",
    },
    standardHeaders:"draft-8",
    legacyHeaders:false
}))