import { pool } from "../config/db.js";
import { formatDateForMySQL } from "../utils/dateUtils.js";
import dotenv from "dotenv";
dotenv.config(); 

const ADMIN_USER_IDS = process.env.ADMIN_USER_IDS ? process.env.ADMIN_USER_IDS.split(',').map(id => parseInt(id.trim(), 10)) : [1]; 

export const getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM user");
    const usersWithoutPasswords = rows.map(({ password: _, ...user }) => user);
    res.json(usersWithoutPasswords);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM user WHERE user_id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    const { password: _, ...userWithoutPassword } = rows[0];
    res.json(userWithoutPassword);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Missing required fields", error: "Email and password are required" });

  try {
    const [users] = await pool.query("SELECT * FROM user WHERE LOWER(email) = LOWER(?)", [email.trim()]);
    if (users.length === 0) return res.status(401).json({ message: "Invalid credentials", error: "Email or password is incorrect" });

    const user = users[0];
    if (user.password !== password.trim()) return res.status(401).json({ message: "Invalid credentials", error: "Email or password is incorrect" });

    const isAdmin = ADMIN_USER_IDS.includes(user.user_id);
    const token = `demo-token-${user.user_id}-${Date.now()}`;
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ success: true, user: userWithoutPassword, isAdmin: isAdmin, token: token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const createUser = async (req, res) => {
  const { uname, email, password, birth_date, phone_numbers, home_town } = req.body;
  if (!uname || !email || !password) return res.status(400).json({ message: "Missing fields" });

  try {
    const formattedBirthDate = formatDateForMySQL(birth_date);
    const [result] = await pool.query(
      "INSERT INTO user (uname, email, password, birth_date, phone_numbers, home_town) VALUES (?, ?, ?, ?, ?, ?)",
      [uname.trim(), email.toLowerCase().trim(), password, formattedBirthDate, phone_numbers?.trim() || null, home_town?.trim() || null]
    );
    const [created] = await pool.query("SELECT * FROM user WHERE user_id = ?", [result.insertId]);
    const { password: _, ...userWithoutPassword } = created[0];
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: "Email already exists" });
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { uname, email, password, birth_date, phone_numbers, home_town } = req.body;
  const requesterId = req.userId;
  const isAdmin = req.isAdmin;

  if (!isAdmin && requesterId !== parseInt(id, 10)) {
    return res.status(403).json({
      message: "Forbidden",
      error: "You can only update your own profile"
    });
  }

  try {
    const [existing] = await pool.query("SELECT * FROM user WHERE user_id = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ message: "User not found" });

    const updates = [];
    const values = [];
    
    if (uname) { updates.push("uname = ?"); values.push(uname); }
    if (email) { updates.push("email = ?"); values.push(email); }
    if (password) { updates.push("password = ?"); values.push(password); }
    if (birth_date) { updates.push("birth_date = ?"); values.push(formatDateForMySQL(birth_date)); }
    if (phone_numbers) { updates.push("phone_numbers = ?"); values.push(phone_numbers); }
    if (home_town) { updates.push("home_town = ?"); values.push(home_town); }

    if (updates.length === 0) return res.status(400).json({ message: "No updates provided" });

    values.push(id);
    await pool.query(`UPDATE user SET ${updates.join(", ")} WHERE user_id = ?`, values);
    
    const [updated] = await pool.query("SELECT * FROM user WHERE user_id = ?", [id]);
    const { password: _, ...userWithoutPassword } = updated[0];
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM user WHERE user_id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// --- THIS IS THE MISSING PART THAT FIXES YOUR 404 ---
export const getJoinedEvents = async (req, res) => {
  const { id } = req.params;
  try {
    const query = `
      SELECT e.* FROM event e 
      JOIN event_participants ep ON e.event_id = ep.event_id 
      WHERE ep.user_id = ?
    `;
    const [rows] = await pool.query(query, [id]);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching joined events:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};