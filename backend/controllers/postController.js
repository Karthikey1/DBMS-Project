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
    if (userExists.length === 0) {
      return res.status(404).json({ 
        message: "User not found",
        error: `The user_id ${userId} does not exist in the database. Please use a valid user ID.`
      });
    }

    // Validate that community exists
    const [communityExists] = await pool.query(
      "SELECT community_id FROM community WHERE community_id = ?",
      [communityId]
    );
    if (communityExists.length === 0) {
      return res.status(404).json({ 
        message: "Community not found",
        error: `The community_id ${communityId} does not exist in the database. Please use a valid community ID.`
      });
    }

    // Check if user is a member of the community
    const [membership] = await pool.query(
      "SELECT role FROM members WHERE user_id = ? AND community_id = ?",
      [userId, communityId]
    );
    if (membership.length === 0) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "You must be a member of this community to create posts. Please join the community first."
      });
    }

    const postId = await getNextSequentialId("post", "post_id");

    await pool.query(
      "INSERT INTO post (post_id, title, content, user_id, community_id) VALUES (?, ?, ?, ?, ?)",
      [postId, trimmedTitle, trimmedContent, userId, communityId]
    );
    // Return post with author name
    const [created] = await pool.query(`
      SELECT p.*, u.uname AS author_name
      FROM post p
      JOIN user u ON p.user_id = u.user_id
      WHERE p.post_id = ?
    `, [postId]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error("Create post error:", err);
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({ 
        message: "Invalid user_id or community_id",
        error: "The user_id or community_id does not exist in the database."
      });
    }
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

// Update post (author or admin)
export const updatePost = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  try {
    const [existing] = await pool.query("SELECT * FROM post WHERE post_id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    const post = existing[0];
    const isAuthor = post.user_id === req.userId;

    if (!isAuthor && !req.isAdmin) {
      return res.status(403).json({
        message: "Forbidden",
        error: "Only the author or an admin can update this post"
      });
    }

    const updates = [];
    const values = [];

    if (typeof title === "string") {
      const trimmedTitle = title.trim();
      if (trimmedTitle.length === 0) {
        return res.status(400).json({
          message: "Invalid title",
          error: "Title cannot be empty"
        });
      }
      updates.push("title = ?");
      values.push(trimmedTitle);
    }

    if (typeof content === "string") {
      const trimmedContent = content.trim();
      if (trimmedContent.length === 0) {
        return res.status(400).json({
          message: "Invalid content",
          error: "Content cannot be empty"
        });
      }
      updates.push("content = ?");
      values.push(trimmedContent);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No updates provided" });
    }

    values.push(id);
    await pool.query(`UPDATE post SET ${updates.join(", ")} WHERE post_id = ?`, values);

    const [updated] = await pool.query(`
      SELECT p.*, u.uname AS author_name, c.cname AS community_name
      FROM post p
      JOIN user u ON p.user_id = u.user_id
      JOIN community c ON p.community_id = c.community_id
      WHERE p.post_id = ?
    `, [id]);

    res.json(updated[0]);
  } catch (err) {
    console.error("Update post error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete post
export const deletePost = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId; // From auth middleware

  try {
    // Check if post exists and user is the author
    const [post] = await pool.query(
      "SELECT user_id FROM post WHERE post_id = ?",
      [id]
    );

    if (post.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post[0].user_id !== userId && !req.isAdmin) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "Only the post author can delete this post"
      });
    }

    const [result] = await pool.query("DELETE FROM post WHERE post_id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Delete post error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};
