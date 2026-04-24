import "dotenv/config";
import express from "express";
import cors from "cors";
import { initDatabase } from "./db/init.js";
import { registrationsRouter } from "./routes/registrations.js";

const PORT = Number(process.env.PORT || 3000);
const DB_FILE_PATH = process.env.DB_FILE_PATH || "./data/events.sqlite";
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "*";

async function bootstrap() {
  const db = await initDatabase(DB_FILE_PATH);
  const app = express();

  app.use(cors({ origin: FRONTEND_ORIGIN === "*" ? true : FRONTEND_ORIGIN }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/registrations", registrationsRouter(db));

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API server running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", error);
  process.exit(1);
});
