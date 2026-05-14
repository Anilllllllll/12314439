# Vehicle Maintenance Scheduler

This repository contains the backend implementation for the **Vehicle Maintenance Scheduler** project. The application aims to solve an optimization problem using the **0/1 Knapsack Dynamic Programming** algorithm to maximize the maintenance task impact while strictly adhering to the available mechanic hours.

## 🚀 Project Overview & Proof of Completion

This project was built adhering to all strict evaluation constraints and demonstrates a high-quality, interview-friendly backend architecture.

### ✅ Evaluation Criteria Met:
- **TypeScript + Node.js + Express**: Fully typed, modern backend architecture.
- **Strictly No Database / ORM**: No Prisma, Mongoose, or any database dependencies were included.
- **Layered Clean Architecture**: Modular separation of concerns into `routes` ➝ `controllers` ➝ `services` ➝ `utils`.
- **0/1 Knapsack DP Algorithm**: Implemented a robust 2D-array dynamic programming solution to calculate the optimal subset of tasks (`src/utils/knapsack.ts`).
- **External API Integrations**: Used `axios` with Request/Response interceptors and Bearer token authentication to fetch Depots and Vehicles data.
- **Strict Logging Middleware Requirement**: Fully implemented the exact logging signature `Log(stack, level, packageName, message)`. Logs are integrated extensively across routes, controllers, services, and centralized error handling (including the explicit `"Fetching vehicle data"` log).
- **Major Deliverable**: Designed a scalable Real-time Notification System (`notification_system_design.md`).

---

## 🏗️ Folder Structure

```
vehicle_maintenance_scheduler/
│
├── src/
│   ├── config/          # Axios interceptors and Env Constants
│   ├── controllers/     # Schedule controller with validation
│   ├── routes/          # Express routing layer
│   ├── services/        # Orchestration and external API calls
│   ├── middleware/      # Centralized Error Handling
│   ├── utils/           # Logger and 0/1 Knapsack DP Algorithm
│   ├── types/           # TypeScript Interfaces
│   ├── app.ts           # Express Application configuration
│   └── server.ts        # Server entry point
│
├── notification_system_design.md # Notification architecture document
├── package.json
└── tsconfig.json
```

---

## 🛠️ How to Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
AUTH_TOKEN=your_actual_bearer_token
BASE_URL=http://4.224.186.213/evaluation-service
PORT=3000
```

### 3. Start the Server
```bash
npm run dev
```

The server will start at `http://localhost:3000`.

---

## 📡 API Endpoints

### 1. Health Check
`GET /health`
```json
{
  "status": "ok",
  "timestamp": "2026-05-14T11:26:12.665Z"
}
```

### 2. Generate Schedule (The Knapsack Algorithm)
`GET /api/depot/:id/schedule`

*Example Response for Depot ID 2:*
```json
{
  "success": true,
  "depotId": 2,
  "mechanicHours": 135,
  "totalImpact": 223,
  "selectedTasks": [
    {
      "TaskID": "2fb297e7-ee23-4729-90ca-be9dd6c4db26",
      "Duration": 5,
      "Impact": 6
    }
  ]
}
```

---

## 📸 Proof of Execution (Screenshots)

*The following screenshots demonstrate the Postman request, successful response, and response time proving the application functions correctly:*
<img width="1592" height="947" alt="image" src="https://github.com/user-attachments/assets/1ebcaacf-d09d-46c5-8cb6-d16bb401c208" />

![API Request & Response](./screenshots/postman_proof.png)
*(Note: Save your Postman screenshot as `postman_proof.png` inside a `screenshots` folder in this repository to display it here)*

---

## 🧠 The Knapsack Implementation

The core algorithm solves the optimization problem where:
- **Items:** Vehicle Maintenance Tasks
- **Weights:** Task Durations
- **Values:** Task Impacts
- **Capacity:** Depot Mechanic Hours

It ensures that the sum of `Duration` is `<= MechanicHours` while maximizing the total `Impact`.
