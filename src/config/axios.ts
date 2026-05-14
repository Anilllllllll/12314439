import axios from "axios";
import { BASE_URL, AUTH_TOKEN } from "./constants";
import { Log } from "../utils/logger";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    ...(AUTH_TOKEN && { Authorization: `Bearer ${AUTH_TOKEN}` }),
  },
});

axiosInstance.interceptors.request.use((config) => {
  Log("backend", "info", "service", `External API call: ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    Log("backend", "info", "service", `External API response: ${response.status}`);
    return response;
  },
  (error) => {
    Log("backend", "error", "service", `External API error: ${error.message}`);
    return Promise.reject(error);
  }
);

export default axiosInstance;
