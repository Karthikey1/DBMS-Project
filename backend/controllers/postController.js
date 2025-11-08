import { pool } from "../config/db.js";
import { getNextSequentialId } from "../utils/idUtils.js";

// Get all posts
export const getAllPosts = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, u.uname AS author_name, c.cname AS community_name
      FROM post p
      JOIN user u ON p.user_id = u.user_id
      JOIN community c ON p.community_id = c.community_id
      ORDER BY p.created_at DESC;
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all posts for a community
export const getCommunityPosts = async (req, res) => {
  const { id } = req.params;
  try {
