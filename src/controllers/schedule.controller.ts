import { Request, Response, NextFunction } from "express";
import { generateSchedule } from "../services/scheduler.service";
import { Log } from "../utils/logger";

export const getSchedule = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const depotId = parseInt(req.params.id, 10);

    if (isNaN(depotId) || depotId <= 0) {
      Log("backend", "warn", "controller", `Invalid depot ID received: ${req.params.id}`);
      res.status(400).json({
        success: false,
        error: "Invalid depot ID. Must be a positive integer.",
      });
      return;
    }

    Log("backend", "info", "controller", `Processing schedule request for depot ID: ${depotId}`);

    const schedule = await generateSchedule(depotId);

    Log("backend", "info", "controller", `Schedule response sent for depot ID: ${depotId}`);
    res.status(200).json(schedule);
  } catch (error: any) {
    if (error.message.includes("not found")) {
      Log("backend", "warn", "controller", `Depot not found: ${error.message}`);
      res.status(404).json({
        success: false,
        error: error.message,
      });
      return;
    }
    Log("backend", "error", "controller", `Schedule generation failed: ${error.message}`);
    next(error);
  }
};
