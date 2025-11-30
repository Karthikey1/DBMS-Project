import dotenv from "dotenv";
dotenv.config(); // Load environment variables

import { pool } from "../config/db.js";

const ADMIN_USER_IDS = process.env.ADMIN_USER_IDS ? process.env.ADMIN_USER_IDS.split(',').map(id => parseInt(id.trim(), 10)) : [1]; // Default to [1] if not set

/**
 * Lightweight demo auth middleware.
 * Requires an explicit user identifier from headers/query/body.
 */
export const requireAuth = (req, res, next) => {
  const candidates = [
    req.headers["x-user-id"],
    req.headers["user-id"],
    req.body?.user_id,
    req.body?.userId,
    req.query?.user_id,
    req.query?.userId
  ];

  const parsedId = candidates
    .map((value) => {
      if (value === undefined || value === null || value === "") return null;
      const parsed = parseInt(value, 10);
      return Number.isNaN(parsed) ? null : parsed;
    })
    .find((value) => value !== null);

  if (parsedId === null || parsedId === undefined) {
    return res.status(401).json({
      message: "Unauthorized",
      error: "Missing user identifier. Include x-user-id header or user_id in the request."
    });
  }

  req.userId = parsedId;
  req.isAdmin = ADMIN_USER_IDS.includes(req.userId);
  next();
};

export const requireAdmin = (req, res, next) => {
  // Now relies on req.isAdmin being set by requireAuth
  if (req.isAdmin) {
    next();
  } else {
    res.status(403).json({ 
      message: "Forbidden",
      error: "You do not have permission to perform this action. Admin role required."
    });
  }
};

/**
 * Check if user is the owner of a resource
 */
export const checkOwnership = async (req, res, next) => {
  try {
    const userId = req.userId;
    const resourceId = req.params.id;
    const resourceType = req.resourceType; // Set by route handler

    if (!resourceType) {
      return res.status(500).json({ 
        message: "Server error",
        error: "Resource type not specified"
      });
    }

    let ownerId = null;

    switch (resourceType) {
      case 'post':
        const [postRows] = await pool.query(
          "SELECT user_id FROM post WHERE post_id = ?",
          [resourceId]
        );
        if (postRows.length === 0) {
          return res.status(404).json({ message: "Post not found" });
        }
        ownerId = postRows[0].user_id;
        break;

      case 'event':
        const [eventRows] = await pool.query(
          "SELECT user_id FROM event WHERE event_id = ?",
          [resourceId]
        );
        if (eventRows.length === 0) {
          return res.status(404).json({ message: "Event not found" });
        }
        ownerId = eventRows[0].user_id;
        break;

      case 'community':
        const [communityRows] = await pool.query(
          "SELECT user_id FROM community WHERE community_id = ?",
          [resourceId]
        );
        if (communityRows.length === 0) {
          return res.status(404).json({ message: "Community not found" });
        }
        ownerId = communityRows[0].user_id;
        break;

      default:
        return res.status(500).json({ 
          message: "Server error",
          error: "Unknown resource type"
        });
    }

    if (ownerId !== userId) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "You do not have permission to perform this action. Only the creator can modify or delete this resource."
      });
    }

    next();
  } catch (err) {
    console.error("Authorization check error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

/**
 * Check if user is admin or moderator of a community
 */
export const checkCommunityRole = async (req, res, next) => {
  try {
    const userId = req.userId;
    const communityId = req.params.id || req.body.community_id;

    if (!communityId) {
      return res.status(400).json({ 
        message: "Bad request",
        error: "Community ID is required"
      });
    }

    // Check if user is admin or moderator
    const [membership] = await pool.query(
      "SELECT role FROM members WHERE user_id = ? AND community_id = ?",
      [userId, communityId]
    );

    if (membership.length === 0) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "You are not a member of this community"
      });
    }

    const role = membership[0].role;
    if (role !== 'admin' && role !== 'moderator') {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "You do not have permission to perform this action. Admin or moderator role required."
      });
    }

    req.userRole = role;
    next();
  } catch (err) {
    console.error("Community role check error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

/**
 * Check if user is member of a community
 */
export const checkCommunityMembership = async (req, res, next) => {
  try {
    const userId = req.userId;
    const communityId = req.params.id || req.body.community_id;

    if (!communityId) {
      return res.status(400).json({ 
        message: "Bad request",
        error: "Community ID is required"
      });
    }

    // Check if user is a member
    const [membership] = await pool.query(
      "SELECT role FROM members WHERE user_id = ? AND community_id = ?",
      [userId, communityId]
    );

    if (membership.length === 0) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "You must be a member of this community to perform this action"
      });
    }

    req.userRole = membership[0].role;
    next();
  } catch (err) {
    console.error("Community membership check error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};
