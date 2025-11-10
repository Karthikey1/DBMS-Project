import { pool } from "../config/db.js";
import { getNextSequentialId } from "../utils/idUtils.js";

// Get all events
export const getAllEvents = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.*, u.uname AS organizer_name, c.cname AS community_name
      FROM event e
      LEFT JOIN user u ON e.user_id = u.user_id
      LEFT JOIN community c ON e.community_id = c.community_id
      ORDER BY e.event_date DESC;
    `);
    res.json(rows);
