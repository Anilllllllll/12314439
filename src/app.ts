import express from "express";
import { scheduleRoutes } from "./routes/schedule.routes";
import { errorMiddleware } from "./middleware/error.middleware";
import { Log } from "./utils/logger";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  Log("backend", "info", "route", "Health check endpoint hit");
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", scheduleRoutes);

app.use(errorMiddleware);

export default app;
