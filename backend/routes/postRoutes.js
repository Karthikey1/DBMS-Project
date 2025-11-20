import express from "express";
import { getAllPosts, getCommunityPosts, createPost, deletePost, updatePost } from "../controllers/postController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllPosts);
router.get("/community/:id/posts", getCommunityPosts);
router.post("/", requireAuth, createPost);
router.put("/:id", requireAuth, updatePost);
router.delete("/:id", requireAuth, deletePost);

export default router;
