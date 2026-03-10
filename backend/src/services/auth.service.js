import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

const issueTokens = async (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

  await User.findByIdAndUpdate(user._id, {
    refreshTokenHash,
    lastLoginAt: new Date()
  });

  return { accessToken, refreshToken };
};

export const signup = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "Email already registered");

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role });
  const tokens = await issueTokens(user);

  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    ...tokens
  };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) throw new ApiError(401, "Invalid email or password");

  const isValid = await user.comparePassword(password);
  if (!isValid) throw new ApiError(401, "Invalid email or password");

  const tokens = await issueTokens(user);

  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    ...tokens
  };
};

export const refreshSession = async (refreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_err) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const user = await User.findById(payload.sub).select("+refreshTokenHash");
  if (!user || !user.refreshTokenHash) throw new ApiError(401, "Session expired");

  const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!isMatch) throw new ApiError(401, "Session expired");

  const tokens = await issueTokens(user);

  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    ...tokens
  };
};

export const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};
