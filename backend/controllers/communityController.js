import { pool } from "../config/db.js";
import { getNextSequentialId } from "../utils/idUtils.js";

// Get all communities with creator name + member count
export const getCommunities = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.*, u.uname AS creator_name,
        (SELECT COUNT(*) FROM members m WHERE m.community_id = c.community_id) AS member_count
      FROM community c
      LEFT JOIN user u ON c.user_id = u.user_id
      ORDER BY c.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// Get single community by ID
export const getCommunityById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.uname AS creator_name,
        (SELECT COUNT(*) FROM members m WHERE m.community_id = c.community_id) AS member_count
       FROM community c 
       LEFT JOIN user u ON c.user_id = u.user_id 
       WHERE community_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Community not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Create new community
export const createCommunity = async (req, res) => {
  const { cname, description, user_id } = req.body;
  
  // Validate required fields
  if (!cname || !user_id) {
    return res.status(400).json({ 
      message: "Missing required fields",
      error: "cname and user_id are required"
    });
  }

  // Validate and sanitize input
  const trimmedCname = cname.trim();
  const trimmedDescription = description?.trim() || null;

  if (trimmedCname.length === 0) {
    return res.status(400).json({ 
      message: "Invalid community name",
      error: "Community name cannot be empty"
    });
  }

  if (trimmedCname.length > 100) {
    return res.status(400).json({ 
      message: "Invalid community name",
      error: "Community name must be 100 characters or less"
    });
  }

  // Validate user_id is a number
  const userId = parseInt(user_id);
  if (isNaN(userId) || userId <= 0) {
    return res.status(400).json({ 
      message: "Invalid user_id",
      error: "user_id must be a positive number"
    });
  }

  try {
    // Validate that user exists
    const [userExists] = await pool.query(
      "SELECT user_id FROM user WHERE user_id = ?",
      [userId]
    );
    if (userExists.length === 0) {
      return res.status(404).json({ 
        message: "User not found",
        error: `The user_id ${userId} does not exist in the database. Please use a valid user ID.`
      });
    }

    // Check if community name already exists (optional - you may want to allow duplicate names)
    // Uncomment if you want unique community names
    // const [nameCheck] = await pool.query(
    //   "SELECT community_id FROM community WHERE cname = ?",
    //   [trimmedCname]
    // );
    // if (nameCheck.length > 0) {
    //   return res.status(409).json({ 
    //     message: "Community name already exists",
    //     error: "A community with this name already exists. Please choose a different name."
    //   });
    // }

    const communityId = await getNextSequentialId("community", "community_id");

    await pool.query(
      "INSERT INTO community (community_id, cname, description, user_id) VALUES (?, ?, ?, ?)",
      [communityId, trimmedCname, trimmedDescription, userId]
    );

    // Automatically add creator as admin member
    try {
      await pool.query(
        "INSERT INTO members (user_id, community_id, role) VALUES (?, ?, ?)",
        [userId, communityId, 'admin']
      );
    } catch (memberErr) {
      // If adding member fails, log error but don't fail the community creation
      // (in case there's a duplicate or constraint issue)
      console.error("Error adding creator as member:", memberErr);
    }

    // Return community with creator name and member count
    const [created] = await pool.query(`
      SELECT c.*, u.uname AS creator_name,
        (SELECT COUNT(*) FROM members m WHERE m.community_id = c.community_id) AS member_count
      FROM community c
      LEFT JOIN user u ON c.user_id = u.user_id
      WHERE c.community_id = ?
    `, [communityId]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error("Create community error:", err);
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({ 
        message: "Invalid user_id",
        error: "The user_id does not exist in the database."
      });
    }
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

// Update community details
export const updateCommunity = async (req, res) => {
  const { id } = req.params;
  const { cname, description } = req.body;

  try {
    const [existing] = await pool.query(
      "SELECT * FROM community WHERE community_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Community not found" });
    }

    const community = existing[0];
    const isOwner = community.user_id === req.userId;

    if (!isOwner && !req.isAdmin) {
      return res.status(403).json({
        message: "Forbidden",
        error: "Only the creator or an admin can update this community"
      });
    }

    const updates = [];
    const values = [];

    if (typeof cname === "string") {
      const trimmedName = cname.trim();
      if (trimmedName.length === 0) {
        return res.status(400).json({
          message: "Invalid community name",
          error: "Community name cannot be empty"
        });
      }
      updates.push("cname = ?");
      values.push(trimmedName);
    }

    if (typeof description === "string") {
      const trimmedDescription = description.trim();
      updates.push("description = ?");
      values.push(trimmedDescription.length ? trimmedDescription : null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No updates provided" });
    }

    values.push(id);
    await pool.query(`UPDATE community SET ${updates.join(", ")} WHERE community_id = ?`, values);

    const [updated] = await pool.query(`
      SELECT c.*, u.uname AS creator_name,
        (SELECT COUNT(*) FROM members m WHERE m.community_id = c.community_id) AS member_count
      FROM community c
      LEFT JOIN user u ON c.user_id = u.user_id
      WHERE c.community_id = ?
    `, [id]);

    res.json(updated[0]);
  } catch (err) {
    console.error("Update community error:", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};

// Get all communities joined by a user
export const getUserCommunities = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.*, m.membership_id, m.role, m.joined_on,
        (SELECT COUNT(*) FROM members m2 WHERE m2.community_id = c.community_id) AS member_count
      FROM community c
      JOIN members m ON c.community_id = m.community_id
      WHERE m.user_id = ?
      ORDER BY m.joined_on DESC;
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete community
export const deleteCommunity = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId; // From auth middleware

  try {
    // Check if community exists and user is the creator
    const [community] = await pool.query(
      "SELECT user_id FROM community WHERE community_id = ?",
      [id]
    );

    if (community.length === 0) {
      return res.status(404).json({ message: "Community not found" });
    }

    if (!req.isAdmin && community[0].user_id !== userId) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "Only the community creator can delete this community"
      });
    }

    // Delete all members first (due to foreign key constraint)
    await pool.query("DELETE FROM members WHERE community_id = ?", [id]);
    
    // Delete all posts
    await pool.query("DELETE FROM post WHERE community_id = ?", [id]);
    
    // Delete all events
    await pool.query("DELETE FROM event WHERE community_id = ?", [id]);
    
    // Delete the community
    const [result] = await pool.query("DELETE FROM community WHERE community_id = ?", [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Community not found" });
    }

    res.json({ message: "Community deleted successfully" });
  } catch (err) {
    console.error("Delete community error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};
