import { Request, Response, NextFunction } from "express";
import { Log } from "../utils/logger";

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  Log("backend", "error", "middleware", `Unhandled error: ${err.message}`);
  Log("backend", "debug", "middleware", `Stack trace: ${err.stack}`);

  res.status(500).json({
    success: false,
    error: "Internal Server Error",
    message: err.message,
  });
};
