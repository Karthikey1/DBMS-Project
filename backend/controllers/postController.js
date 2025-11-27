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
    const [rows] = await pool.query(`
      SELECT p.*, u.uname AS author_name
      FROM post p
      JOIN user u ON p.user_id = u.user_id
      WHERE p.community_id = ?
      ORDER BY p.created_at DESC;
    `, [id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Create new post
export const createPost = async (req, res) => {
  const { title, content, user_id, community_id } = req.body;
  
  // Validate required fields
  if (!title || !content || !user_id || !community_id) {
    return res.status(400).json({ 
      message: "Missing required fields",
      error: "title, content, user_id, and community_id are required"
    });
  }

  // Validate and sanitize input
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  if (trimmedTitle.length === 0) {
    return res.status(400).json({ 
      message: "Invalid title",
      error: "Title cannot be empty"
    });
  }

  if (trimmedTitle.length > 200) {
    return res.status(400).json({ 
      message: "Invalid title",
      error: "Title must be 200 characters or less"
    });
  }

  if (trimmedContent.length === 0) {
    return res.status(400).json({ 
      message: "Invalid content",
      error: "Content cannot be empty"
    });
  }

  // Validate user_id and community_id are numbers
  const userId = parseInt(user_id);
  const communityId = parseInt(community_id);

  if (isNaN(userId) || userId <= 0) {
    return res.status(400).json({ 
      message: "Invalid user_id",
      error: "user_id must be a positive number"
    });
  }

  if (isNaN(communityId) || communityId <= 0) {
    return res.status(400).json({ 
      message: "Invalid community_id",
      error: "community_id must be a positive number"
    });
  }

  try {
    // Validate that user exists
    const [userExists] = await pool.query(
      "SELECT user_id FROM user WHERE user_id = ?",
      [userId]
    );
