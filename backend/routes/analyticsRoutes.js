import express from "express";
import { getMemberStats } from "../controllers/analyticsController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/members", requireAuth, requireAdmin, getMemberStats);

export default router;
