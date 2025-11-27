import { pool } from "../config/db.js";

export const getMemberStats = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.cname, COUNT(m.user_id) AS member_count
      FROM community c
      LEFT JOIN members m ON c.community_id = m.community_id
      GROUP BY c.cname
      ORDER BY member_count DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
