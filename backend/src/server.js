import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ensureUploadDir = () => {
  const dir = path.join(__dirname, "..", env.uploadDir);
  fs.mkdirSync(dir, { recursive: true });
};

const bootstrap = async () => {
  ensureUploadDir();
  await connectDb();
  app.listen(env.port, () => {
    console.log(`CivicLink backend running on port ${env.port}`);
  });
};

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
