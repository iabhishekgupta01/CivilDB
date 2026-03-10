import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { ok } from "../utils/response.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
  return ok(res, { user: req.user }, "Profile fetched");
});

export default router;
