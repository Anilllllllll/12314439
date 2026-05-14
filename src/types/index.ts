export interface Depot {
  ID: number;
  MechanicHours: number;
}

export interface Vehicle {
  TaskID: string;
  Duration: number;
  Impact: number;
}

export interface DepotsResponse {
  depots: Depot[];
}

export interface VehiclesResponse {
  vehicles: Vehicle[];
}

export interface ScheduleResponse {
  success: boolean;
  depotId: number;
  mechanicHours: number;
  totalImpact: number;
  selectedTasks: Vehicle[];
}

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export type BackendPackage =
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "repository"
  | "route"
  | "service";

export type SharedPackage = "auth" | "config" | "middleware" | "utils";

export type LogPackage = BackendPackage | SharedPackage;
