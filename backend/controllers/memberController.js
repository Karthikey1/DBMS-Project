import { pool } from "../config/db.js";

// Join community
export const joinCommunity = async (req, res) => {
  const { user_id, community_id, role } = req.body;
  
  // Validate required fields
  if (!user_id || !community_id) {
    return res.status(400).json({ 
      message: "Missing required fields",
      error: "user_id and community_id are required"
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

  // Validate role if provided
  const validRoles = ['admin', 'moderator', 'member'];
  const userRole = role && validRoles.includes(role.toLowerCase()) 
    ? role.toLowerCase() 
    : 'member';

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

    // Check if already a member
    const [exists] = await pool.query(
      "SELECT * FROM members WHERE user_id = ? AND community_id = ?",
      [userId, communityId]
    );
    if (exists.length > 0) {
      return res.status(409).json({ 
        message: "User already joined this community",
        error: "This user is already a member of this community."
      });
    }

    const [result] = await pool.query(
      "INSERT INTO members (user_id, community_id, role) VALUES (?, ?, ?)",
      [userId, communityId, userRole]
    );
    const [created] = await pool.query("SELECT * FROM members WHERE membership_id = ?", [result.insertId]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error("Join community error:", err);
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({ 
        message: "Invalid user_id or community_id",
        error: "The user_id or community_id does not exist in the database. Please use valid IDs."
      });
    }
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

// Leave community
export const leaveCommunity = async (req, res) => {
  const { membershipId } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM members WHERE membership_id = ?", [membershipId]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Membership not found" });
    res.json({ message: "Left community successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get members of a community
export const getCommunityMembers = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT m.membership_id, m.user_id, u.uname, m.role, m.joined_on
      FROM members m
      JOIN user u ON m.user_id = u.user_id
      WHERE m.community_id = ?
      ORDER BY m.joined_on DESC;
    `, [id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
