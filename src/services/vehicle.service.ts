import axiosInstance from "../config/axios";
import { Vehicle, VehiclesResponse } from "../types";
import { Log } from "../utils/logger";

export const fetchVehicles = async (): Promise<Vehicle[]> => {
  Log("backend", "info", "service", "Fetching vehicles from external API");
  try {
    const response = await axiosInstance.get<VehiclesResponse>("/vehicles");
    Log("backend", "info", "service", `Fetched ${response.data.vehicles.length} vehicle tasks`);
    return response.data.vehicles;
  } catch (error: any) {
    Log("backend", "error", "service", `Failed to fetch vehicles: ${error.message}`);
    throw new Error("Failed to fetch vehicles from external API");
  }
};
