import express from "express";
import {
  getCommunities,
  getCommunityById,
  createCommunity,
  getUserCommunities,
  deleteCommunity,
  updateCommunity
} from "../controllers/communityController.js";
import { getCommunityPosts } from "../controllers/postController.js";
import { getCommunityEvents } from "../controllers/eventController.js";
import { getCommunityMembers } from "../controllers/memberController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getCommunities);
router.post("/", requireAuth, createCommunity);
router.get("/user/:id", requireAuth, getUserCommunities);

// Community-specific routes for posts, events, and members (must come before /:id)
router.get("/:id/posts", getCommunityPosts);
router.get("/:id/events", getCommunityEvents);
router.get("/:id/members", getCommunityMembers);

// Update community (creator or admin)
router.put("/:id", requireAuth, updateCommunity);

// Delete community (protected - only creator can delete)
router.delete("/:id", requireAuth, deleteCommunity);

// Generic community route (must come last to avoid matching more specific routes)
router.get("/:id", getCommunityById);

export default router;
