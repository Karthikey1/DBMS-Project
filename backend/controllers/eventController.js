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
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Create new event
export const createEvent = async (req, res) => {
  const { event_title, event_description, event_date, location, user_id, community_id } = req.body;
  
  // Validate required fields
  if (!event_title || !event_date || !location || !user_id || !community_id) {
    return res.status(400).json({ 
      message: "Missing required fields",
      error: "event_title, event_date, location, user_id, and community_id are required"
    });
  }

  // Validate and sanitize input
  const trimmedTitle = event_title.trim();
  const trimmedDescription = event_description?.trim() || null;
  const trimmedLocation = location.trim();

  if (trimmedTitle.length === 0) {
    return res.status(400).json({ 
      message: "Invalid event title",
      error: "Event title cannot be empty"
    });
  }

  if (trimmedTitle.length > 200) {
    return res.status(400).json({ 
      message: "Invalid event title",
      error: "Event title must be 200 characters or less"
    });
  }

  if (trimmedLocation.length === 0) {
    return res.status(400).json({ 
      message: "Invalid location",
      error: "Location cannot be empty"
    });
  }

  if (trimmedLocation.length > 255) {
    return res.status(400).json({ 
      message: "Invalid location",
      error: "Location must be 255 characters or less"
    });
  }

  // Validate user_id and community_id are numbers
  const userId = parseInt(user_id);
  const communityId = parseInt(community_id);

