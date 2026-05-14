import { Router } from "express";
import { getSchedule } from "../controllers/schedule.controller";
import { Log } from "../utils/logger";

const router = Router();

Log("backend", "info", "route", "Registering schedule routes");

router.get("/depot/:id/schedule", getSchedule);

export { router as scheduleRoutes };
