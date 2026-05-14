import app from "./app";
import { PORT } from "./config/constants";
import { Log } from "./utils/logger";

app.listen(PORT, () => {
  Log("backend", "info", "config", `Server running on port ${PORT}`);
});
