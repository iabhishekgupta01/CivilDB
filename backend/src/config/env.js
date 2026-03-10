import dotenv from "dotenv";

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civiclink",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret",
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "1h",
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "30d",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  maxFileSizeMb: toNumber(process.env.MAX_FILE_SIZE_MB, 8),
  captureSessionTtlSeconds: toNumber(process.env.CAPTURE_SESSION_TTL_SECONDS, 90),
  maxCaptureSkewSeconds: toNumber(process.env.MAX_CAPTURE_SKEW_SECONDS, 300),
  duplicateRadiusMeters: toNumber(process.env.DUPLICATE_RADIUS_METERS, 100),
  resolutionDisputeWindowHours: toNumber(process.env.RESOLUTION_DISPUTE_WINDOW_HOURS, 24)
};
