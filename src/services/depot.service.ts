import axiosInstance from "../config/axios";
import { Depot, DepotsResponse } from "../types";
import { Log } from "../utils/logger";

export const fetchDepots = async (): Promise<Depot[]> => {
  Log("backend", "info", "service", "Fetching depots from external API");
  try {
    const response = await axiosInstance.get<DepotsResponse>("/depots");
    Log("backend", "debug", "service", `Raw depots response: ${JSON.stringify(response.data)}`);
    Log("backend", "info", "service", `Fetched ${response.data.depots.length} depots`);
    return response.data.depots;
  } catch (error: any) {
    Log("backend", "error", "service", `Failed to fetch depots: ${error.message}`);
    throw new Error("Failed to fetch depots from external API");
  }
};

export const fetchDepotById = async (id: number): Promise<Depot | undefined> => {
  Log("backend", "info", "service", `Looking up depot with ID: ${id}`);
  const depots = await fetchDepots();
  const depot = depots.find((d) => d.ID === id);

  if (!depot) {
    Log("backend", "warn", "service", `Depot with ID ${id} not found`);
  } else {
    Log("backend", "info", "service", `Found depot ID ${id} with ${depot.MechanicHours} mechanic hours`);
  }

  return depot;
};
