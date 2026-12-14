import express from "express"
import helmet from "helmet"
import cors from "cors"
import { rateLimiter } from "./middleware/rateLimiter.js";
import { hppProtection } from "./middleware/hpp.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/AppError.js";
import {env} from "./config/env.js"
import { notFound } from "./middleware/notFound.js";
import { validate } from "./middleware/validation.js";
import { registerSchema } from "./validations/auth.validation.js";
import { success } from "zod";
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

app.post("/test-validation", validate(registerSchema),(req, res) => {
    res.status(200).json({
        success:true,
        message: "validation successful",
        data: req.body,
    })
})

app.use(notFound)
app.use(errorHandler)

app.listen(env.port, ()=>{
    console.log(`running on port:${env.port}`)
    console.log(`environment:${env.nodeEnv}`)
})