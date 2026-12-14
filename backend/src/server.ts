import express from "express"
import helmet from "helmet"
import cors from "cors"
import { rateLimiter } from "./middleware/rateLimiter.js";
import { hppProtection } from "./middleware/hpp.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/AppError.js";
import {env} from "./config/env.js"
import { notFound } from "./middleware/notFound.js";
const app = express()

app.use(helmet())
app.use(express.json())

app.use(cors({
    origin: env.frontendUrl,
    methods:["GET", "POST", "PUT", "PATCH", "DELETE"],
}))

app.use(rateLimiter)

app.use(hppProtection)

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message:"API is running!"
    })
})

app.get("/test-app-error", (_req, _res, next) => {
    next(new AppError("you are not authorized", 403))
})

app.use(notFound)
app.use(errorHandler)

app.listen(env.port, ()=>{
    console.log(`running on port:${env.port}`)
    console.log(`environment:${env.nodeEnv}`)
})