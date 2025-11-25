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
