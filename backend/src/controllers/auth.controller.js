import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/response.js";
import * as authService from "../services/auth.service.js";

const cookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax"
};

export const signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);

  res.cookie("accessToken", result.accessToken, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.cookie("refreshToken", result.refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });

  return ok(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken
    },
    "Signup successful",
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);

  res.cookie("accessToken", result.accessToken, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.cookie("refreshToken", result.refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });

  return ok(res, result, "Login successful");
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  const result = await authService.refreshSession(token);

  res.cookie("accessToken", result.accessToken, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.cookie("refreshToken", result.refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });

  return ok(res, result, "Token refreshed");
});

export const me = asyncHandler(async (req, res) => {
  return ok(res, { user: req.user }, "Current user fetched");
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  return ok(res, {}, "Logged out");
});
