import { z } from "zod";
import { ROLES } from "../constants/enums.js";

export const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum([ROLES.CITIZEN, ROLES.STAFF, ROLES.ADMIN, ROLES.NGO]).optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100)
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(20)
});
