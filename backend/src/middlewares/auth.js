import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { User } from "../models/User.js";

const extractToken = (req) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  if (req.cookies?.accessToken) return req.cookies.accessToken;
  return null;
};

export const requireAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next(new ApiError(401, "Authentication required"));

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select("_id role name email isActive");
    if (!user || !user.isActive) return next(new ApiError(401, "Invalid user session"));

    req.user = user;
    next();
  } catch (_err) {
    next(new ApiError(401, "Invalid or expired token"));
  }
};

export const requireRoles = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, "Authentication required"));
  if (!roles.includes(req.user.role)) return next(new ApiError(403, "Insufficient permissions"));
  next();
};
