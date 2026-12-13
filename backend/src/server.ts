import express from "express"
import "dotenv/config";
const app = express()

const PORT = Number(process.env.PORT) || 5000;

app.use(express.json())

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message:"API is running!"
    })
})

app.listen(PORT, ()=>{
    console.log(`running on port:${PORT}`)
})