import { fetchDepotById } from "./depot.service";
import { fetchVehicles } from "./vehicle.service";
import { knapsack } from "../utils/knapsack";
import { ScheduleResponse } from "../types";
import { Log } from "../utils/logger";

export const generateSchedule = async (depotId: number): Promise<ScheduleResponse> => {
  Log("backend", "info", "service", `Generating schedule for depot ID: ${depotId}`);

  const depot = await fetchDepotById(depotId);

  if (!depot) {
    Log("backend", "error", "service", `Depot ${depotId} not found`);
    throw new Error(`Depot with ID ${depotId} not found`);
  }

  const vehicles = await fetchVehicles();

  if (vehicles.length === 0) {
    Log("backend", "warn", "service", "No vehicle tasks available");
    return {
      success: true,
      depotId: depot.ID,
      mechanicHours: depot.MechanicHours,
      totalImpact: 0,
      selectedTasks: [],
    };
  }

  const selectedTasks = knapsack(vehicles, depot.MechanicHours);

  const totalImpact = selectedTasks.reduce((sum, task) => sum + task.Impact, 0);

  Log("backend", "info", "service", `Schedule generated: ${selectedTasks.length} tasks, total impact: ${totalImpact}`);

  return {
    success: true,
    depotId: depot.ID,
    mechanicHours: depot.MechanicHours,
    totalImpact,
    selectedTasks,
  };
};
