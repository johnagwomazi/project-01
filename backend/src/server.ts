import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimiter } from "./middleware/rateLimiter.js";
import { hppProtection } from "./middleware/hpp.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { env } from "./config/env.js";
import { notFound } from "./middleware/notFound.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js"
import cookieParser from "cookie-parser";
import goalRoutes from "./routes/goal.routes.js"
import subGoalRoutes from "./routes/subGoal.routes.js"

const app = express();

app.use(helmet());
app.use(express.json());

app.use(
  cors({
    origin: env.frontendUrl,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);

app.use(rateLimiter);

app.use(hppProtection);

app.use(cookieParser())

app.get("/", (req, res) => {
    res.status(200).json({
    success: true,
    message: "API is running!",
});
});

app.use("/api/auth", authRoutes)
app.use("/api/goals", goalRoutes)
app.use("/api/goals", subGoalRoutes)


app.use(notFound);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(env.port, () => {
      console.log(`server running on port ${env.port} in ${env.nodeEnv} mode`);
    });
  } catch (error) {
    console.error("Server startupfailed:", error);
    process.exit(1);
  }
};

void startServer();
