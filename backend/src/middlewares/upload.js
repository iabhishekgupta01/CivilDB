import fs from "fs";
import path from "path";
import multer from "multer";
import { env } from "../config/env.js";

const uploadBaseDir = path.resolve(process.cwd(), env.uploadDir);
const originalDir = path.join(uploadBaseDir, "original");
const processedDir = path.join(uploadBaseDir, "processed");

for (const dir of [uploadBaseDir, originalDir, processedDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, originalDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const sanitized = file.originalname.replace(/\s+/g, "-").toLowerCase();
    cb(null, `${unique}-${sanitized}`);
  }
});

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];

export const upload = multer({
  storage,
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!imageMimeTypes.includes(file.mimetype)) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  }
});

export const uploadPaths = {
  base: uploadBaseDir,
  original: originalDir,
  processed: processedDir
};
