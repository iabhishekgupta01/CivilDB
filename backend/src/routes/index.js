import { Router } from "express";
import authRoutes from "./auth.routes.js";
import captureRoutes from "./capture.routes.js";
import mediaRoutes from "./media.routes.js";
import issuesRoutes from "./issues.routes.js";
import usersRoutes from "./users.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "CivicLink API healthy" });
});

router.use("/auth", authRoutes);
router.use("/capture", captureRoutes);
router.use("/media", mediaRoutes);
router.use("/issues", issuesRoutes);
router.use("/users", usersRoutes);

export const apiRouter = router;
