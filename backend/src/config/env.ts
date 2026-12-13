import "dotenv/config"

const port = Number(process.env.PORT??5000)

const nodeEnv = process.env.NODE_ENV??"development"

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";

if(!Number.isInteger(port)||port<1||port>65535){
    throw new Error("invalid PORT configuration")
}

if(!["development", "production","test"].includes(nodeEnv)){
    throw new Error ("invalid NODE_ENV configuration")
}

export const env = {port, nodeEnv, frontendUrl,}