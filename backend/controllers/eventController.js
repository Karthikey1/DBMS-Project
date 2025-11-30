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

  // Validate and format event_date
  let formattedEventDate = event_date;
  if (event_date && typeof event_date === 'string') {
    try {
      const dateObj = new Date(event_date);
      if (isNaN(dateObj.getTime())) {
        return res.status(400).json({ 
          message: "Invalid event date",
          error: "Please provide a valid date for the event"
        });
      }
      // Format as YYYY-MM-DD HH:MM:SS for MySQL DATETIME
      formattedEventDate = dateObj.toISOString().slice(0, 19).replace('T', ' ');
    } catch (e) {
      return res.status(400).json({ 
        message: "Invalid event date",
        error: "Please provide a valid date for the event"
      });
    }
  } else if (event_date instanceof Date) {
    if (isNaN(event_date.getTime())) {
      return res.status(400).json({ 
        message: "Invalid event date",
        error: "Please provide a valid date for the event"
      });
    }
    formattedEventDate = event_date.toISOString().slice(0, 19).replace('T', ' ');
  } else {
    return res.status(400).json({ 
      message: "Invalid event date",
      error: "Please provide a valid date for the event"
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
        error: "You must be a member of this community to create events. Please join the community first."
      });
    }

    const eventId = await getNextSequentialId("event", "event_id");

    await pool.query(
      `INSERT INTO event (event_id, event_title, event_description, event_date, location, user_id, community_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [eventId, trimmedTitle, trimmedDescription, formattedEventDate, trimmedLocation, userId, communityId]
    );
    // Return event with organizer name
    const [created] = await pool.query(`
      SELECT e.*, u.uname AS organizer_name, c.cname AS community_name
      FROM event e
      LEFT JOIN user u ON e.user_id = u.user_id
      LEFT JOIN community c ON e.community_id = c.community_id
      WHERE e.event_id = ?
    `, [eventId]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error("Create event error:", err);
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

// Get events for a specific community
export const getCommunityEvents = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT e.*, u.uname AS organizer_name
      FROM event e
      JOIN user u ON e.user_id = u.user_id
      WHERE e.community_id = ?
      ORDER BY e.event_date ASC;
    `, [id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId; // From auth middleware

  try {
    // Check if event exists and user is the organizer
    const [event] = await pool.query(
      "SELECT user_id FROM event WHERE event_id = ?",
      [id]
    );

    if (event.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event[0].user_id !== userId && !req.isAdmin) {
      return res.status(403).json({ 
        message: "Forbidden",
        error: "Only the event organizer can delete this event"
      });
    }

    const [result] = await pool.query("DELETE FROM event WHERE event_id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err);
    res.status(500).json({ 
      message: "Server error", 
      error: err.message 
    });
  }
};

// Update event details
export const updateEvent = async (req, res) => {
  const { id } = req.params;
  const { event_title, event_description, event_date, location } = req.body;

  try {
    const [existing] = await pool.query("SELECT * FROM event WHERE event_id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = existing[0];
    const isOrganizer = event.user_id === req.userId;

    if (!isOrganizer && !req.isAdmin) {
      return res.status(403).json({
        message: "Forbidden",
        error: "Only the organizer or an admin can update this event"
      });
    }

    const updates = [];
    const values = [];

    if (typeof event_title === "string") {
      const trimmedTitle = event_title.trim();
      if (trimmedTitle.length === 0) {
        return res.status(400).json({
          message: "Invalid event title",
          error: "Event title cannot be empty"
        });
      }
      updates.push("event_title = ?");
      values.push(trimmedTitle);
    }

    if (typeof event_description === "string") {
      updates.push("event_description = ?");
      values.push(event_description.trim() || null);
    }

    if (typeof location === "string") {
      const trimmedLocation = location.trim();
      if (trimmedLocation.length === 0) {
        return res.status(400).json({
          message: "Invalid location",
          error: "Location cannot be empty"
        });
      }
      updates.push("location = ?");
      values.push(trimmedLocation);
    }

    if (event_date) {
      const dateObj = new Date(event_date);
      if (isNaN(dateObj.getTime())) {
        return res.status(400).json({
          message: "Invalid event date",
          error: "Please provide a valid date for the event"
        });
      }
      const formattedDate = dateObj.toISOString().slice(0, 19).replace("T", " ");
      updates.push("event_date = ?");
      values.push(formattedDate);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No updates provided" });
    }

    values.push(id);
    await pool.query(`UPDATE event SET ${updates.join(", ")} WHERE event_id = ?`, values);

    const [updated] = await pool.query(`
      SELECT e.*, u.uname AS organizer_name, c.cname AS community_name
      FROM event e
      LEFT JOIN user u ON e.user_id = u.user_id
      LEFT JOIN community c ON e.community_id = c.community_id
      WHERE e.event_id = ?
    `, [id]);

    res.json(updated[0]);
  } catch (err) {
    console.error("Update event error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Join event
export const joinEvent = async (req, res) => {
  const { id: eventId } = req.params;
  const { user_id } = req.body;

  // Validate user_id
  const parsedUserId = parseInt(user_id);
  if (isNaN(parsedUserId) || parsedUserId <= 0) {
    return res.status(400).json({ message: "Invalid user_id provided" });
  }

  // Validate eventId
  const parsedEventId = parseInt(eventId);
  if (isNaN(parsedEventId) || parsedEventId <= 0) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  try {
    // Check if event exists
    const [eventExists] = await pool.query("SELECT event_id FROM event WHERE event_id = ?", [parsedEventId]);
    if (eventExists.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user exists
    const [userExists] = await pool.query("SELECT user_id FROM user WHERE user_id = ?", [parsedUserId]);
    if (userExists.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has already joined the event
    const [alreadyJoined] = await pool.query(
      "SELECT * FROM event_participants WHERE event_id = ? AND user_id = ?",
      [parsedEventId, parsedUserId]
    );

    if (alreadyJoined.length > 0) {
      return res.status(409).json({ message: "User has already joined this event" });
    }

    // Add user to event participants
    await pool.query(
      "INSERT INTO event_participants (event_id, user_id) VALUES (?, ?)",
      [parsedEventId, parsedUserId]
    );

    res.status(201).json({ message: "Successfully joined event" });
  } catch (err) {
    console.error("Join event error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get events joined by a user
export const getJoinedEvents = async (req, res) => {
  const { userId } = req.params; // Expect userId from URL params

  // Validate userId
  const parsedUserId = parseInt(userId);
  if (isNaN(parsedUserId) || parsedUserId <= 0) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  try {
    // Check if user exists
    const [userExists] = await pool.query("SELECT user_id FROM user WHERE user_id = ?", [parsedUserId]);
    if (userExists.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    // Retrieve events joined by the user
    const [joinedEvents] = await pool.query(
      `SELECT e.*, u.uname AS organizer_name, c.cname AS community_name
       FROM event e
       JOIN event_participants ep ON e.event_id = ep.event_id
       LEFT JOIN user u ON e.user_id = u.user_id
       LEFT JOIN community c ON e.community_id = c.community_id
       WHERE ep.user_id = ?
       ORDER BY e.event_date DESC;`,
      [parsedUserId]
    );

    res.status(200).json(joinedEvents);
  } catch (err) {
    console.error("Get joined events error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
