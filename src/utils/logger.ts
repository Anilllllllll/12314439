import { LogLevel, LogPackage } from "../types";

export const Log = (
  stack: "backend",
  level: LogLevel,
  packageName: LogPackage,
  message: string
): void => {
  const timestamp = new Date().toISOString();
  const formattedMessage = `[${timestamp}] [${stack.toUpperCase()}] [${level.toUpperCase()}] [${packageName}] ${message}`;

  switch (level) {
    case "debug":
      console.debug(formattedMessage);
      break;
    case "info":
      console.info(formattedMessage);
      break;
    case "warn":
      console.warn(formattedMessage);
      break;
    case "error":
      console.error(formattedMessage);
      break;
    case "fatal":
      console.error(formattedMessage);
      break;
    default:
      console.log(formattedMessage);
  }
};
