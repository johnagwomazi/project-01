import express from "express"
import helmet from "helmet"
import cors from "cors"
import {env} from "./config/env.js"
const app = express()

app.use(express.json())
app.use(helmet())

app.use(cors({
    origin: env.frontendUrl,
    methods:["GET", "POST", "PUT", "PATCH", "DELETE"],
}))

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message:"API is running!"
    })
})

app.listen(env.port, ()=>{
    console.log(`running on port:${env.port}`)
    console.log(`environment:${env.nodeEnv}`)
})