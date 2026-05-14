import dotenv from "dotenv";
dotenv.config();

export const PORT = process.env.PORT || 3000;
export const BASE_URL = process.env.BASE_URL || "http://4.224.186.213/evaluation-service";
export const AUTH_TOKEN = process.env.AUTH_TOKEN || "";

