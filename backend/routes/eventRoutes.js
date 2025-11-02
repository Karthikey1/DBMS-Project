import express from "express";
import {
  getAllEvents,
  createEvent,
  getCommunityEvents,
  deleteEvent,
  joinEvent,
  getJoinedEvents,
  updateEvent
} from "../controllers/eventController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllEvents);
router.post("/", requireAuth, createEvent);
router.get("/community/:id/events", getCommunityEvents);
router.put("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);
router.post("/:id/join", requireAuth, joinEvent);
router.get("/user/:userId/events/joined", requireAuth, getJoinedEvents);

export default router;
