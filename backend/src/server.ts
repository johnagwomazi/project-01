import express from "express"
import {env} from "./config/env.js"
const app = express()

app.use(express.json())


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