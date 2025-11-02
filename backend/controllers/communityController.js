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
