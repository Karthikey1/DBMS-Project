import express from "express";
import { 
  getUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser,
  loginUser,
  getJoinedEvents // <--- 1. ADD THIS IMPORT
} from "../controllers/userController.js";
import { getUserCommunities } from "../controllers/communityController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", requireAuth, requireAdmin, getUsers);
router.post("/", createUser);
router.post("/login", loginUser);

// Get user's communities (must come before /:id)
router.get("/:id/communities", requireAuth, getUserCommunities);

// --- 2. ADD THIS NEW ROUTE HERE ---
// Get events the user has joined
router.get("/:id/events/joined", requireAuth, getJoinedEvents);
// ----------------------------------

// Generic user routes
router.get("/:id", requireAuth, getUserById);
router.put("/:id", requireAuth, updateUser);
router.delete("/:id", requireAuth, requireAdmin, deleteUser);

export default router;